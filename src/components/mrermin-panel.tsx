import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { mrerminRef } from "@/lib/builders";
import { beginMrErminConnect } from "@/lib/mrermin-connect.functions";
import { useServerFn } from "@tanstack/react-start";
import { CONNECT_ERRORS, MRERMIN_EVENT, authorizeUrl, pkceChallenge, randomToken, redirectUriFor, saveMrErminAccount, saveMrErminPending, type MrErminAccount } from "@/lib/mrermin-connect";
import { useMrErminAccount } from "@/lib/use-mrermin-ref";
import { getSafeLocalStorage } from "@/lib/safe-local-storage";

export function MrErminPanel() {
  const { t } = useI18n();
  const account = useMrErminAccount();
  const begin = useServerFn(beginMrErminConnect);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [manual, setManual] = useState("");
  const [embedded, setEmbedded] = useState(false);
  useEffect(() => { try { setEmbedded(window.self !== window.top); } catch { setEmbedded(true); } }, []);
  const store = (next: MrErminAccount | null) => { saveMrErminAccount(getSafeLocalStorage(), next); window.dispatchEvent(new Event(MRERMIN_EVENT)); };
  const connect = async () => {
    setBusy(true); setError("");
    try {
      const start = await begin();
      if (!start.ok) { setError(start.error); setBusy(false); return; }
      const verifier = randomToken(), state = randomToken();
      saveMrErminPending(getSafeLocalStorage(), { state, verifier, createdAt: Date.now() });
      window.location.assign(authorizeUrl({ endpoint: start.endpoint, clientId: start.clientId, redirectUri: redirectUriFor(window.location.origin), state, challenge: await pkceChallenge(verifier) }));
    } catch { setError(CONNECT_ERRORS.unreachable); setBusy(false); }
  };
  const saveManual = () => {
    const code = mrerminRef(manual);
    if (!code) { setError("Bitte einen gültigen Empfehlungscode eintragen."); return; }
    setError(""); setManual(""); store({ code, source: "manual" });
  };
  return <section aria-label={t("MrErmin-Konto")} className="rounded-xl border border-border p-4 space-y-3 min-w-0">
    <h2 className="font-semibold flex items-center gap-2"><Globe className="size-4 shrink-0" />{t("MrErmin-Konto")}</h2>
    {account ? <>
      <p className="text-sm" data-testid="mrermin-status">{account.source === "login" ? (account.email ? t("Verbunden als {0}", [account.email]) : t("Mit MrErmin verbunden")) : t("Empfehlungscode von Hand eingetragen")}</p>
      <dl className="text-sm"><dt className="text-muted-foreground">{t("Ihr Empfehlungscode")}</dt><dd className="font-mono font-semibold break-all" data-testid="mrermin-code">{account.code}</dd></dl>
      <p className="text-xs text-muted-foreground">{t("Jede Website, die Sie über „Build with MrErmin“ anlegen, wird Ihnen bei MrErmin als Empfehlung zugeordnet.")}</p>
      <Button variant="outline" size="sm" onClick={() => { setError(""); store(null); }}>{account.source === "login" ? t("Verbindung trennen") : t("Empfehlungscode entfernen")}</Button>
    </> : <>
      <p className="text-sm text-muted-foreground">{t("Verbinden Sie Ihr MrErmin-Konto, damit jede Website, die Sie über „Build with MrErmin“ anlegen, Ihnen als Empfehlung zugeordnet wird. Die Verbindung ist freiwillig; das Cockpit funktioniert auch ohne.")}</p>
      {embedded ? <p className="text-sm">{t("Die Anmeldung funktioniert nicht in der eingebetteten Vorschau.")}{" "}<Link to="/admin" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">{t("Cockpit in eigenem Tab öffnen")}</Link></p>
        : <Button className="h-auto min-h-11 whitespace-normal" onClick={() => void connect()} disabled={busy}><Globe />{busy ? t("Verbinde …") : t("Mit MrErmin verbinden")}</Button>}
      <details className="text-sm">
        <summary className="cursor-pointer text-muted-foreground">{t("Empfehlungscode selbst eintragen")}</summary>
        <form className="mt-2 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); saveManual(); }}>
          <input value={manual} onChange={(e) => setManual(e.target.value)} aria-label={t("Empfehlungscode aus dem MrErmin-Dashboard")} placeholder={t("Empfehlungscode aus dem MrErmin-Dashboard")} autoCapitalize="none" autoCorrect="off" spellCheck={false} className="block min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground" />
          <Button type="submit" size="sm" variant="outline">{t("Speichern")}</Button>
        </form>
      </details>
      <p className="text-xs text-muted-foreground">{t("Auf diesem Gerät werden nur Ihr Empfehlungscode und Ihre E-Mail-Adresse gespeichert. LocalLift behält keinen Zugang zu Ihrem MrErmin-Konto.")}</p>
    </>}
    {error && <p role="alert" className="text-sm text-destructive">{t(error)}</p>}
  </section>;
}
