import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { CONNECT_ERRORS, validRedirectUri } from "./mrermin-connect";

const finish = z.object({
  code: z.string().min(1).max(2000),
  verifier: z.string().min(43).max(128).regex(/^[A-Za-z0-9._~-]+$/),
  redirectUri: z.string().max(300).refine(validRedirectUri),
});

// Nur auf ausdrücklichen Klick: nennt die Anmeldeadresse von MrErmin und die Kennung dieser Anwendung.
export const beginMrErminConnect = createServerFn({ method: "POST" }).handler(async () => {
  const { DEFAULT_CLIENT_ID, discover } = await import("./mrermin-connect.server");
  const endpoints = await discover();
  if (!endpoints) return { ok: false as const, error: CONNECT_ERRORS.unreachable };
  return { ok: true as const, endpoint: endpoints.authorization, clientId: process.env["MRERMIN_CLIENT_ID"] || DEFAULT_CLIENT_ID };
});

// Rückkehr von MrErmin: tauscht den einmaligen Code und liefert nur Empfehlungscode und E-Mail-Adresse.
export const finishMrErminConnect = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => finish.parse(d))
  .handler(async ({ data }) => {
    const { DEFAULT_CLIENT_ID, exchange } = await import("./mrermin-connect.server");
    return exchange(data, process.env["MRERMIN_CLIENT_ID"] || DEFAULT_CLIENT_ID);
  });
