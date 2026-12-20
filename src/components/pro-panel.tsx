import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { getSafeLocalStorage } from "@/lib/safe-local-storage";
import { activateLicense } from "@/lib/license.functions";
import { PRO, paypalUrl, saveLicense } from "@/lib/license";

/** Bezahlen bei PayPal, danach Code eingeben; die Prüfung läuft nur auf Klick. */
export function ProPanel({ onUnlocked }: { onUnlocked: () => void }) {
  const { t } = useI18n();
  const activate = useServerFn(activateLicense);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async () => {
    setBusy(true); setError("");
    try {
      const result = await activate({ data: { email, code } });
      if (!result.ok) { setError(result.error); return; }
      saveLicense(getSafeLocalStorage(), { email, code });
      onUnlocked();
    } catch {
      setError("Freischaltung nicht erreichbar. Bitte mit Internetverbindung erneut versuchen.");
    } finally { setBusy(false); }
  };
  const field = "block w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground";
  return (
    <section aria-label={t("LocalLift Pro")} className="mx-auto max-w-md rounded-3xl border border-primary/40 bg-card p-5 space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold flex items-center gap-2"><Lock className="size-4 shrink-0" /> {t("Power-Dialer für eigene Leads ist Pro")}</h2>
        <p className="text-3xl font-bold">{PRO.price} € <span className="text-sm font-normal text-muted-foreground">{t("einmalig · kein Abo")}</span></p>
        <p className="text-xs text-muted-foreground">{t("Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.")}</p>
      </div>
      <ol className="space-y-3 text-sm">
        <li className="space-y-2"><p><strong>1.</strong> {t("Mit PayPal bezahlen. Der Betrag ist schon eingetragen.")}</p>
          <Button asChild className="w-full"><a href={paypalUrl()} target="_blank" rel="noopener noreferrer"><ExternalLink /> {t("Mit PayPal bezahlen")}</a></Button></li>
        <li><strong>2.</strong> {t("Nach Zahlungseingang erhalten Sie Ihren Freischaltcode an die E-Mail-Adresse Ihres PayPal-Kontos.")}</li>
        <li className="space-y-2"><p><strong>3.</strong> {t("E-Mail-Adresse und Code hier eintragen.")}</p>
          <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
            <label className="block text-xs text-muted-foreground space-y-1">{t("E-Mail-Adresse der Zahlung")}<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} /></label>
            <label className="block text-xs text-muted-foreground space-y-1">{t("Freischaltcode")}<input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="XXXX-XXXX-XXXX" autoCapitalize="characters" className={field} /></label>
            <Button type="submit" variant="outline" className="w-full" disabled={busy || !email.trim() || !code.trim()}>{busy ? t("Prüfe …") : t("Freischalten")}</Button>
          </form></li>
      </ol>
      {error && <p role="alert" className="text-sm text-destructive">{t(error)}</p>}
      <p className="text-xs text-muted-foreground">{t("Die Freischaltung braucht einmal Internet und gilt danach auch offline auf diesem Gerät. Liste, Suche und Pipeline bleiben kostenlos.")}</p>
    </section>
  );
}
