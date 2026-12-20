import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t, useI18n } from "@/lib/i18n";
import { issueLicense } from "@/lib/license.functions";

export const Route = createFileRoute("/lizenz")({
  head: () => ({
    meta: [
      { title: t("Freischaltcodes ausstellen") + " — LocalLift" },
      { name: "description", content: t("Betreiberseite: Freischaltcodes für LocalLift Pro ausstellen.") },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: t("Freischaltcodes ausstellen") + " — LocalLift" },
      { property: "og:description", content: t("Betreiberseite: Freischaltcodes für LocalLift Pro ausstellen.") },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  const issue = useServerFn(issueLicense);
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ email: string; code: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const submit = async () => {
    setBusy(true); setError(""); setResult(null); setCopied(false);
    try {
      const r = await issue({ data: { password, email } });
      if (r.ok) setResult({ email: email.trim().toLowerCase(), code: r.code }); else setError(r.error);
    } catch { setError("Freischaltung nicht erreichbar. Bitte mit Internetverbindung erneut versuchen."); }
    finally { setBusy(false); }
  };
  const mail = result ? `mailto:${result.email}?subject=${encodeURIComponent(t("Ihr Freischaltcode für LocalLift Pro"))}&body=${encodeURIComponent(t("Ihr Freischaltcode für den Power-Dialer: {0}\n\nIm Cockpit auf „Power-Dialer“ tippen und diese E-Mail-Adresse zusammen mit dem Code eintragen: {1}", [result.code, result.email]))}` : "";
  const field = "block w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground";
  return (
    <main className="min-h-screen bg-background text-foreground px-4 py-10">
      <div className="mx-auto max-w-md space-y-5">
        <Link to="/admin" className="text-sm text-primary underline underline-offset-4">{t("Zum Cockpit")}</Link>
        <h1 className="text-2xl font-bold">{t("Freischaltcodes ausstellen")}</h1>
        <p className="text-sm text-muted-foreground">{t("Nur für den Betreiber. Stellen Sie hier kostenlose Freischaltcodes aus oder stellen Sie einen vorhandenen Code erneut bereit. Der Code gilt nur für die eingetragene E-Mail-Adresse.")}</p>
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
          <label className="block text-xs text-muted-foreground space-y-1">{t("Betreiber-Passwort")}<input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} /></label>
          <label className="block text-xs text-muted-foreground space-y-1">{t("E-Mail-Adresse des Käufers")}<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} /></label>
          <Button type="submit" className="w-full" disabled={busy || !password || !email.trim()}>{busy ? t("Prüfe …") : t("Code ausstellen")}</Button>
        </form>
        {error && <p role="alert" className="text-sm text-destructive">{t(error)}</p>}
        {result && <section aria-label={t("Freischaltcode")} className="rounded-xl border border-primary/40 bg-primary/5 p-4 space-y-3">
          <p className="text-xs text-muted-foreground">{result.email}</p>
          <p data-testid="license-code" className="text-2xl font-mono font-bold tracking-wider">{result.code}</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => { void navigator.clipboard.writeText(result.code).then(() => setCopied(true)); }}><Copy /> {copied ? t("Kopiert") : t("Code kopieren")}</Button>
            <Button asChild variant="outline"><a href={mail}><Mail /> {t("Per E-Mail senden")}</a></Button>
          </div>
        </section>}
      </div>
    </main>
  );
}
