import { describe, expect, it, vi } from "vitest";
import { createProOrder, captureProOrder, paymentTicket } from "../lib/paypal.server";
import { PURCHASE_ID, PAYMENT_KEY, loadPendingPayment, validateOrder } from "../lib/paypal";

const requestId = "692b5e88-fba2-4214-a4bd-15c0de0b5a28";
const orderId = "ORDER123";
const secret = "test-only-secret";
const order = (status = "COMPLETED") => ({ id: orderId, status, payer: { email_address: " Buyer@Example.com " }, purchase_units: [{ reference_id: PURCHASE_ID, custom_id: requestId, amount: { currency_code: "EUR", value: "29.00" }, payee: { email_address: "info@nech.de" }, payments: { captures: [{ id: "CAPTURE123", status: "COMPLETED", amount: { currency_code: "EUR", value: "29.00" } }] } }] });
const pending = async () => ({ orderId, requestId, ticket: await paymentTicket(secret, orderId, requestId) });

describe("PayPal Pro checkout", () => {
  it("creates 29 EUR for the configured recipient with a stable request ID", async () => {
    const call = vi.fn().mockResolvedValue({ id: orderId });
    const payment = await createProOrder(secret, requestId, call);
    const [path, init] = call.mock.calls[0]!;
    expect(path).toBe("/v2/checkout/orders");
    expect(init.headers["PayPal-Request-Id"]).toBe(requestId);
    const unit = JSON.parse(init.body).purchase_units[0];
    expect(unit.amount).toEqual({ currency_code: "EUR", value: "29.00" });
    expect(unit.payee).toEqual({ email_address: "info@nech.de" });
    expect(unit.reference_id).toBe(PURCHASE_ID);
    expect(unit.custom_id).toBe(requestId);
    expect(payment.ticket).toBe((await pending()).ticket);
  });
  it("rejects a forged ticket before accessing PayPal", async () => {
    const call = vi.fn();
    await expect(captureProOrder(secret, { ...await pending(), ticket: "0".repeat(64) }, call)).rejects.toThrow("ungültig");
    expect(call).not.toHaveBeenCalled();
  });
  it("binds the ticket to this order and this checkout", async () => {
    expect(await paymentTicket(secret, "OTHERORDER", requestId)).not.toBe((await pending()).ticket);
    expect(await paymentTicket(secret, orderId, "other-checkout")).not.toBe((await pending()).ticket);
  });
  it("never captures an order the buyer has not approved", async () => {
    const call = vi.fn().mockResolvedValue(order("CREATED"));
    await expect(captureProOrder(secret, await pending(), call)).rejects.toThrow("noch nicht");
    expect(call).toHaveBeenCalledTimes(1);
    expect(call.mock.calls[0]![0]).toBe(`/v2/checkout/orders/${orderId}`);
  });
  it("captures an approved order and releases the code only after completed payment", async () => {
    const call = vi.fn().mockResolvedValueOnce(order("APPROVED")).mockResolvedValueOnce({ status: "COMPLETED" }).mockResolvedValueOnce(order());
    const result = await captureProOrder(secret, await pending(), call);
    expect(result.email).toBe("buyer@example.com");
    expect(result.code).toMatch(/^[A-Z2-9]{4}(-[A-Z2-9]{4}){2}$/);
    expect(call.mock.calls[1]![0]).toBe(`/v2/checkout/orders/${orderId}/capture`);
    expect(call.mock.calls[1]![1].headers["PayPal-Request-Id"]).toBe(`ll-capture-${orderId}`);
  });
  it("recovers a completed payment without charging again and returns the same code", async () => {
    const call = vi.fn().mockResolvedValue(order());
    const first = await captureProOrder(secret, await pending(), call);
    const second = await captureProOrder(secret, await pending(), call);
    expect(second).toEqual(first);
    expect(call.mock.calls.every(([path, init]) => path === `/v2/checkout/orders/${orderId}` && !init)).toBe(true);
  });
  it.each(["wrong amount", "wrong currency", "wrong recipient", "wrong product", "wrong checkout"])("rejects %s before capture", async (reason) => {
    const bad = order("APPROVED"); const unit = bad.purchase_units[0]!;
    if (reason === "wrong amount") unit.amount.value = "0.01";
    if (reason === "wrong currency") unit.amount.currency_code = "USD";
    if (reason === "wrong recipient") unit.payee.email_address = "other@example.com";
    if (reason === "wrong product") unit.reference_id = "other-product";
    if (reason === "wrong checkout") unit.custom_id = "other-checkout";
    const call = vi.fn().mockResolvedValue(bad);
    await expect(captureProOrder(secret, await pending(), call)).rejects.toThrow("passt nicht");
    expect(call).toHaveBeenCalledTimes(1);
  });
  it.each(["PENDING", "DECLINED", "REFUNDED"])("does not grant a code for a %s capture", (status) => {
    const raw = order(); raw.purchase_units[0]!.payments.captures[0]!.status = status;
    expect(() => validateOrder(raw, { orderId, requestId }, true)).toThrow("nicht abgeschlossen");
  });
  it("rejects a wrong captured amount even if the order total is correct", () => {
    const raw = order(); raw.purchase_units[0]!.payments.captures[0]!.amount.value = "1.00";
    expect(() => validateOrder(raw, { orderId, requestId }, true)).toThrow("nicht abgeschlossen");
  });
  it("does not issue a code if PayPal omits the buyer email", () => {
    const raw = { ...order(), payer: undefined };
    expect(() => validateOrder(raw, { orderId, requestId }, true)).toThrow("E-Mail-Adresse");
  });
  it("retains the pending payment across reloads, rejects malformed backups", async () => {
    const value = await pending();
    expect(loadPendingPayment({ getItem: (key) => key === PAYMENT_KEY ? JSON.stringify(value) : null })).toEqual(value);
    expect(loadPendingPayment({ getItem: () => "not json" })).toBeNull();
    expect(loadPendingPayment({ getItem: () => JSON.stringify({ orderId }) })).toBeNull();
  });
});
