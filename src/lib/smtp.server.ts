import type { MailInput } from "./smtp";

export type SendResult = { ok: true } | { ok: false; error: string };

export async function sendSmtpMail(m: MailInput): Promise<SendResult> {
  const s = m.smtp;
  const from = { name: s.fromName || s.fromEmail, email: s.fromEmail };
  try {
    try {
      const { WorkerMailer } = await import("worker-mailer");
      const mailer = await WorkerMailer.connect({
        host: s.host, port: s.port, secure: s.security === "ssl", startTls: s.security === "starttls",
        ...(s.user ? { credentials: { username: s.user, password: s.pass }, authType: ["plain", "login"] as const } : {}),
      } as Parameters<typeof WorkerMailer.connect>[0]);
      await mailer.send({ from, to: { email: m.to }, subject: m.subject, text: m.text });
      await mailer.close().catch(() => {});
      return { ok: true };
    } catch (e) {
      // cloudflare:sockets is missing on Node (laptop dev): fall back to nodemailer.
      if (!(e instanceof Error) || !/cloudflare|Cannot find|not supported|No such module/i.test(e.message)) throw e;
      const nodemailer = (await import("nodemailer")).default;
      const t = nodemailer.createTransport({ host: s.host, port: s.port, secure: s.security === "ssl", ignoreTLS: s.security === "none",
        ...(s.user ? { auth: { user: s.user, pass: s.pass } } : {}) });
      await t.sendMail({ from: { name: from.name, address: from.email }, to: m.to, subject: m.subject, text: m.text });
      return { ok: true };
    }
  } catch (e) {
    console.error("SMTP send failed", e instanceof Error ? e.message : e);
    const msg = e instanceof Error ? e.message : "";
    if (/auth|535|534|credentials|password/i.test(msg)) return { ok: false, error: "Anmeldung beim Mailserver fehlgeschlagen – Benutzername/Passwort prüfen." };
    if (/timeout|ECONN|connect|ENOTFOUND|refused/i.test(msg)) return { ok: false, error: "Mailserver nicht erreichbar – Server, Port und Verschlüsselung prüfen." };
    return { ok: false, error: "E-Mail konnte nicht gesendet werden – SMTP-Einstellungen prüfen." };
  }
}
