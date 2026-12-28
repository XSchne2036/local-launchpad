import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { t, useI18n } from "@/lib/i18n";
import { finishMrErminConnect } from "@/lib/mrermin-connect.functions";
import { CONNECT_ERRORS, MRERMIN_EVENT, loadMrErminPending, readCallback, redirectUriFor, saveMrErminAccount, saveMrErminPending } from "@/lib/mrermin-connect";
import { getSafeLocalStorage } from "@/lib/safe-local-storage";

// Rückkehrseite von „Mit MrErmin verbinden“.
export const Route = createFileRoute("/mrermin")({
  head: () => ({
    meta: [
      { title: t("MrErmin-Konto verbinden") + " — LocalLift" },
      { name: "description", content: t("Rückkehrseite: verbindet das LocalLift-Cockpit mit Ihrem MrErmin-Konto.") },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: t("MrErmin-Konto verbinden") + " — LocalLift" },
      { property: "og:description", content: t("Rückkehrseite: verbindet das LocalLift-Cockpit mit Ihrem MrErmin-Konto.") },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

type View = { kind: "working" } | { kind: "idle" } | { kind: "error"; message: string } | { kind: "done"; code: string; email: string };

function Page() {
  const { t } = useI18n();
  const finish = useServerFn(finishMrErminConnect);
  const started = useRef(false);
  const [view, setView] = useState<View>({ kind: "working" });
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const storage = getSafeLocalStorage();
    const result = readCallback(window.location.search, loadMrErminPending(storage), Date.now());
    // Der Code gilt nur einmal: Adresse und gemerkte Anmeldung sofort verwerfen.
    window.history.replaceState(null, "", window.location.pathname);
    if (result.kind === "none") { setView({ kind: "idle" }); return; }
    saveMrErminPending(storage, null);
    if (result.kind === "error") { setView(result); return; }
    finish({ data: { code: result.code, verifier: result.verifier, redirectUri: redirectUriFor(window.location.origin) } })
      .then((r) => {
        if (!r.ok) { setView({ kind: "error", message: r.error }); return; }
        saveMrErminAccount(storage, { code: r.code, source: "login", ...(r.email ? { email: r.email } : {}) });
        window.dispatchEvent(new Event(MRERMIN_EVENT));
        setView({ kind: "done", code: r.code, email: r.email });
      })
      .catch(() => setView({ kind: "error", message: CONNECT_ERRORS.unreachable }));
  }, [finish]);
  return (
    <main className="min-h-screen bg-background text-foreground px-4 py-10">
      <div className="mx-auto max-w-md space-y-5">
        <h1 className="text-2xl font-bold">{t("MrErmin-Konto verbinden")}</h1>
        {view.kind === "working" && <p role="status" className="text-sm text-muted-foreground">{t("Verbindung wird abgeschlossen …")}</p>}
        {view.kind === "idle" && <p className="text-sm text-muted-foreground">{t("Die Verbindung starten Sie im Cockpit unter „Einstellungen & Datensicherung“.")}</p>}
        {view.kind === "error" && <p role="alert" className="text-sm text-destructive">{t(view.message)}</p>}
        {view.kind === "done" && <section aria-label={t("MrErmin-Konto")} className="rounded-xl border border-primary/40 bg-primary/5 p-4 space-y-3">
          <p role="status" className="font-semibold">{view.email ? t("Verbunden als {0}", [view.email]) : t("Mit MrErmin verbunden")}</p>
          <dl className="text-sm"><dt className="text-muted-foreground">{t("Ihr Empfehlungscode")}</dt><dd className="font-mono font-semibold break-all" data-testid="mrermin-code">{view.code}</dd></dl>
          <p className="text-sm text-muted-foreground">{t("Jede Website, die Sie über „Build with MrErmin“ anlegen, wird Ihnen bei MrErmin als Empfehlung zugeordnet.")}</p>
        </section>}
        <Button asChild><Link to="/admin">{t("Zum Cockpit")}</Link></Button>
      </div>
    </main>
  );
}
