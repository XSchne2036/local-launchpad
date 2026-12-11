import { z } from "zod";

/** SMTP settings of one agent; stored only on this device. */
export const smtpSchema = z.object({
  host: z.string().trim().min(1).max(200),
  port: z.number().int().min(1).max(65535),
  security: z.enum(["starttls", "ssl", "none"]),
  user: z.string().max(200),
  pass: z.string().max(500),
  fromEmail: z.string().trim().email().max(200),
  fromName: z.string().max(120),
});
export type SmtpSettings = z.infer<typeof smtpSchema>;
export const mailSchema = z.object({
  smtp: smtpSchema,
  to: z.string().trim().email().max(200),
  subject: z.string().trim().min(1).max(300),
  text: z.string().trim().min(1).max(20000),
});
export type MailInput = z.infer<typeof mailSchema>;
export const EMPTY_SMTP: SmtpSettings = { host: "", port: 587, security: "starttls", user: "", pass: "", fromEmail: "", fromName: "" };
const KEY = "ll-smtp-v1";
type StorageAccess = Pick<Storage, "getItem" | "setItem">;

export function loadSmtp(storage: StorageAccess): SmtpSettings | null {
  try {
    const parsed = smtpSchema.safeParse(JSON.parse(storage.getItem(KEY) ?? "null"));
    return parsed.success ? parsed.data : null;
  } catch { return null; }
}
export function saveSmtp(storage: StorageAccess, s: SmtpSettings | null): void {
  storage.setItem(KEY, s ? JSON.stringify(s) : "");
}
/** Usual port for each security mode. */
export function defaultPort(security: SmtpSettings["security"]): number {
  return security === "ssl" ? 465 : 587;
}
