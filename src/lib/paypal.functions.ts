import { createServerFn } from "@tanstack/react-start";
import { checkoutInput, captureInput } from "./paypal";

export const createPayPalOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => checkoutInput.parse(data))
  .handler(async ({ data }) => {
    const secret = process.env["LICENSE_SECRET"];
    if (!secret) return { ok: false as const, error: "Die Freischaltung ist auf diesem Server noch nicht eingerichtet." };
    const { createProOrder } = await import("./paypal.server");
    try { return { ok: true as const, payment: await createProOrder(secret, data.requestId) }; }
    catch (error) { return { ok: false as const, error: error instanceof Error && !error.message.startsWith("PayPal ") ? error.message : "PayPal ist gerade nicht erreichbar. Bitte erneut versuchen." }; }
  });

export const capturePayPalOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => captureInput.parse(data))
  .handler(async ({ data }) => {
    const secret = process.env["LICENSE_SECRET"];
    if (!secret) return { ok: false as const, error: "Die Freischaltung ist auf diesem Server noch nicht eingerichtet." };
    const { captureProOrder } = await import("./paypal.server");
    try { return { ok: true as const, license: await captureProOrder(secret, data) }; }
    catch (error) { return { ok: false as const, error: error instanceof Error && !error.message.startsWith("PayPal ") ? error.message : "Zahlungsstatus konnte nicht geprüft werden. Bitte vorhandene Zahlung erneut prüfen, nicht nochmals bezahlen." }; }
  });