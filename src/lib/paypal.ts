import { z } from "zod";
import { PRO, normalizeEmail } from "./license";

export const checkoutInput = z.object({ requestId: z.string().uuid() });
export const captureInput = z.object({ orderId: z.string().regex(/^[A-Z0-9]{1,36}$/), requestId: z.string().uuid(), ticket: z.string().regex(/^[a-f0-9]{64}$/) });
export type PendingPayment = z.infer<typeof captureInput>;
export const PAYMENT_KEY = "ll-paypal-pending-v1";
export const PURCHASE_ID = "locallift-pro-v1";

const orderSchema = z.object({
  id: z.string(), status: z.string(),
  payer: z.object({ email_address: z.string().optional() }).optional(),
  payment_source: z.object({ paypal: z.object({ email_address: z.string().optional() }).optional() }).optional(),
  purchase_units: z.array(z.object({
    reference_id: z.string().optional(), custom_id: z.string().optional(),
    amount: z.object({ currency_code: z.string(), value: z.string() }).optional(),
    payee: z.object({ email_address: z.string().optional() }).optional(),
    payments: z.object({ captures: z.array(z.object({
      id: z.string(), status: z.string(), amount: z.object({ currency_code: z.string(), value: z.string() }),
    })).optional() }).optional(),
  })),
});
export function validateOrder(raw: unknown, pending: Pick<PendingPayment, "orderId" | "requestId">, completed = false) {
  const order = orderSchema.parse(raw);
  const unit = order.purchase_units[0];
  if (order.id !== pending.orderId || order.purchase_units.length !== 1 || !unit || unit.reference_id !== PURCHASE_ID || unit.custom_id !== pending.requestId ||
      unit.amount?.currency_code !== PRO.currency || unit.amount.value !== PRO.price.toFixed(2) ||
      normalizeEmail(unit.payee?.email_address ?? "") !== PRO.paypal) throw new Error("Die Zahlung passt nicht zu LocalLift Pro.");
  if (completed) {
    const captures = unit.payments?.captures;
    if (order.status !== "COMPLETED" || captures?.length !== 1 || captures[0]?.status !== "COMPLETED" ||
        captures[0].amount.currency_code !== PRO.currency || captures[0].amount.value !== PRO.price.toFixed(2)) throw new Error("Die Zahlung ist noch nicht abgeschlossen. Bitte später erneut prüfen.");
    const email = normalizeEmail(order.payer?.email_address ?? order.payment_source?.paypal?.email_address ?? "");
    if (!z.string().email().max(200).safeParse(email).success) throw new Error("PayPal hat keine gültige E-Mail-Adresse übermittelt. Bitte mit dem Zahlungsbeleg an info@mrermin.de wenden.");
    return { order, email };
  }
  return { order, email: "" };
}

export function loadPendingPayment(storage: { getItem(k: string): string | null }): PendingPayment | null {
  try { const parsed = captureInput.safeParse(JSON.parse(storage.getItem(PAYMENT_KEY) ?? "null")); return parsed.success ? parsed.data : null; }
  catch { return null; }
}