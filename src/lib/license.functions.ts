import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const activation = z.object({ email: z.string().trim().email().max(200), code: z.string().trim().min(4).max(40) });
const issue = z.object({ password: z.string().min(1).max(200), email: z.string().trim().email().max(200) });
const BUSY = "Zu viele Versuche. Bitte in einer Minute erneut versuchen.";
const SETUP = "Die Freischaltung ist auf diesem Server noch nicht eingerichtet.";

export const activateLicense = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => activation.parse(d))
  .handler(async ({ data }) => {
    const { checkLicense, reserveAttempt } = await import("./license.server");
    const secret = process.env["LICENSE_SECRET"];
    if (!secret) {
      // Eigene Laptop-Installation ohne Lizenzschlüssel: der Betreiber arbeitet ohne Sperre.
      const { isLocalRuntime } = await import("./access.server");
      if (isLocalRuntime(process.env["LOCALLIFT_LOCAL"] === "1")) return { ok: true as const };
      return { ok: false as const, error: SETUP };
    }
    if (!reserveAttempt()) return { ok: false as const, error: BUSY };
    if (!(await checkLicense(secret, data.email, data.code))) return { ok: false as const, error: "Der Code passt nicht zu dieser E-Mail-Adresse." };
    return { ok: true as const };
  });

export const issueLicense = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => issue.parse(d))
  .handler(async ({ data }) => {
    const { licenseCode, reserveAttempt, safeEqual } = await import("./license.server");
    const secret = process.env["LICENSE_SECRET"];
    const admin = process.env["LICENSE_ADMIN_PASSWORD"];
    if (!secret || !admin) return { ok: false as const, error: SETUP };
    if (!reserveAttempt()) return { ok: false as const, error: BUSY };
    if (!safeEqual(data.password, admin)) return { ok: false as const, error: "Das Betreiber-Passwort stimmt nicht." };
    return { ok: true as const, code: await licenseCode(secret, data.email) };
  });
