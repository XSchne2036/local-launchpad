import { PRO } from "./license";
import { licenseCode, safeEqual } from "./license.server";
import { PURCHASE_ID, validateOrder, type PendingPayment } from "./paypal";

type PayPal = (path: string, init?: RequestInit) => Promise<unknown>;
export async function paypal(path: string, init: RequestInit = {}): Promise<unknown> {
  const apiKey = process.env["LOVABLE_API_KEY"], connectionKey = process.env["PAYPAL_API_KEY"];
  if (!apiKey || !connectionKey) throw new Error("PayPal ist auf diesem Server noch nicht eingerichtet.");
  const response = await fetch(`https://connector-gateway.lovable.dev/paypal${path}`, {
    ...init, headers: { Authorization: `Bearer ${apiKey}`, "X-Connection-Api-Key": connectionKey, "Content-Type": "application/json", Accept: "application/json", ...init.headers },
  });
  if (!response.ok) {
    const body = await response.text();
    // Provider errors can contain personal data; do not log full order responses.
    console.error(`PayPal request failed [${response.status}]: ${body}`);
    throw new Error(`PayPal ${response.status}: ${body}`);
  }
  return response.json();
}

export async function paymentTicket(secret: string, orderId: string, requestId: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(`locallift-paypal-v1:${orderId}:${requestId}`)));
  return Array.from(signature, (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function createProOrder(secret: string, requestId: string, call: PayPal = paypal): Promise<PendingPayment> {
  const raw = await call("/v2/checkout/orders", {
    method: "POST", headers: { "PayPal-Request-Id": requestId, Prefer: "return=representation" },
    body: JSON.stringify({ intent: "CAPTURE", purchase_units: [{
      reference_id: PURCHASE_ID, custom_id: requestId, description: PRO.item,
      amount: { currency_code: PRO.currency, value: PRO.price.toFixed(2) }, payee: { email_address: PRO.paypal },
    }] }),
  });
  const id = typeof raw === "object" && raw !== null && "id" in raw ? raw.id : null;
  if (typeof id !== "string" || !/^[A-Z0-9]{1,36}$/.test(id)) throw new Error("PayPal hat keine gültige Bestellung erstellt.");
  return { orderId: id, requestId, ticket: await paymentTicket(secret, id, requestId) };
}

export async function captureProOrder(secret: string, pending: PendingPayment, call: PayPal = paypal) {
  if (!safeEqual(pending.ticket, await paymentTicket(secret, pending.orderId, pending.requestId))) throw new Error("Die Zahlungsbestätigung ist ungültig.");
  const path = `/v2/checkout/orders/${pending.orderId}`;
  let raw = await call(path);
  const { order } = validateOrder(raw, pending);
  if (order.status === "APPROVED") {
    await call(`${path}/capture`, { method: "POST", headers: { "PayPal-Request-Id": `ll-capture-${pending.orderId}`, Prefer: "return=representation" }, body: "{}" });
    raw = await call(path);
  } else if (order.status !== "COMPLETED") {
    throw new Error("Die Zahlung wurde noch nicht bei PayPal bestätigt.");
  }
  const { email } = validateOrder(raw, pending, true);
  return { email, code: await licenseCode(secret, email) };
}