import { createFileRoute, Link } from "@tanstack/react-router";
import { Bot, Download, ShieldCheck } from "lucide-react";
import { LanguageSwitch } from "@/components/language-switch";
import { Button } from "@/components/ui/button";
import { t, useI18n } from "@/lib/i18n";

const URL = "https://locallift.mrermin.de/mcp-server";
const TITLE = "MCP-Server für Kaltakquise: LocalLift mit Claude, Codex & LM Studio";
const DESCRIPTION = "Lokaler MCP-Server für LocalLift: KI-Agenten wie Claude, Codex, LM Studio, Cursor oder Windsurf arbeiten offline mit Ihren eigenen Leads, Notizen und Rückrufen – ohne Cloud-Datenbank.";

const TOOLS: [string, string][] = [
  ["workspace_summary", "Überblick: Leads, Ergebnisse je Status, Länder, fällige Rückrufe, Anrufe heute."],
  ["find_leads", "Eigene Leads durchsuchen – nach Firma, Ort, Branche, Telefonnummer, Notiz, Status, Land, WhatsApp."],
  ["get_lead", "Alles zu einem Betrieb samt fertigen Links für Anruf, WhatsApp und Google Maps."],
  ["next_calls", "Anrufreihenfolge: fällige Rückrufe zuerst, danach offene Betriebe."],
  ["save_call_result", "Ergebnis, Notiz, Kundenantwort und Rückruftermin nach dem Gespräch speichern."],
  ["add_leads", "Eigene Betriebe aus einer Liste hinzufügen, ohne Dubletten."],
  ["check_phone", "Rufnummern aus 245 Ländern prüfen: internationales Format, Handy oder Festnetz."],
  ["website_draft_link", "Link für einen Website-Entwurf des Betriebs bei MrErmin erzeugen."],
  ["open_cockpit", "Das LocalLift-Cockpit im Browser öffnen – Liste, Pipeline oder Power-Dialer."],
];
const FAQ: [string, string][] = [
  ["Braucht der MCP-Server Internet?", "Nein. Er läuft auf Ihrem Rechner, stellt selbst keine Verbindung ins Internet her und liest und schreibt nur Ihre eigene LocalLift-Datei. Internet brauchen Sie einmal zum Herunterladen und immer dann, wenn Sie im Cockpit neue Betriebe über die Google-Suche holen."],
  ["Bekomme ich Leads von LocalLift?", "Nein. LocalLift gibt keine Kundendaten heraus. Sie bauen Ihren eigenen Bestand auf: mit der Suche im Cockpit oder mit Betrieben, die Ihr KI-Agent aus Ihren eigenen Listen hinzufügt."],
  ["Sieht mein KI-Anbieter meine Leads?", "Das hängt von Ihrem KI-Programm ab. Ein lokales Modell in LM Studio oder Ollama verarbeitet alles auf Ihrem Rechner. Ein Cloud-Modell wie Claude oder Codex erhält die Daten, die ein Werkzeug ihm zurückgibt, und verarbeitet sie beim jeweiligen Anbieter."],
  ["Ruft die KI selbst an?", "Nein. Der Agent bereitet vor, sortiert und dokumentiert. Den Anruf starten Sie selbst im Cockpit – per Telefon, WhatsApp oder Videocall."],
  ["Wie kommen die Änderungen ins Cockpit?", "Im Laptop-Betrieb über „Lokal abgleichen“, sonst über „Daten importieren“ mit der Datei, die der Agent bearbeitet hat. Der Import führt zusammen und überschreibt nichts blind: Ein Rückruftermin oder eine Kundenantwort, die im Cockpit schon eingetragen ist, bleibt bestehen."],
  ["Mit welchen Programmen funktioniert das?", "Mit jedem Programm, das lokale MCP-Server über die Standard-Ein-/Ausgabe (stdio) startet: Claude Desktop, Claude Code, Codex, LM Studio, Cursor, Windsurf, OpenClaw, Hermes und andere. Ollama-Modelle nutzen den Server über ein solches Programm."],
];

const JSON_CONFIG = `{
  "mcpServers": {
    "locallift": {
      "command": "node",
      "args": ["/pfad/zu/locallift-mcp.mjs", "--file", "/pfad/zu/workspace.json"]
    }
  }
}`;
const CODEX_CONFIG = `[mcp_servers.locallift]
command = "node"
args = ["/pfad/zu/locallift-mcp.mjs", "--file", "/pfad/zu/workspace.json"]`;
const CLAUDE_CODE = `claude mcp add locallift -- node /pfad/zu/locallift-mcp.mjs --file /pfad/zu/workspace.json`;

export const Route = createFileRoute("/mcp-server")({
  head: () => ({
    meta: [
      { title: t(TITLE) },
      { name: "description", content: t(DESCRIPTION) },
      { property: "og:title", content: t(TITLE) },
      { property: "og:description", content: t(DESCRIPTION) },
      { property: "og:type", content: "article" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org", "@type": "SoftwareApplication", name: "LocalLift MCP Server",
        applicationCategory: "BusinessApplication", operatingSystem: "Windows, macOS, Linux", url: URL,
        downloadUrl: "https://locallift.mrermin.de/locallift-mcp.mjs", description: t(DESCRIPTION),
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        author: { "@type": "Person", name: "Björn Böttjer" },
      }) },
      { type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: t(q), acceptedAnswer: { "@type": "Answer", text: t(a) } })),
      }) },
    ],
  }),
  component: Page,
});

function Code({ label, children }: { label: string; children: string }) {
  return <figure className="min-w-0 space-y-2">
    <figcaption className="text-sm font-medium text-foreground">{label}</figcaption>
    <pre className="overflow-x-auto rounded-xl border border-border bg-muted p-4 text-xs leading-relaxed text-foreground"><code>{children}</code></pre>
  </figure>;
}

function Page() {
  const { t } = useI18n();
  const h2 = "font-display text-2xl font-bold text-foreground";
  return <div className="min-h-screen bg-background text-foreground">
    <header className="border-b border-border px-5 py-4">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
        <Link to="/" className="font-display font-bold">LocalLift</Link>
        <LanguageSwitch />
      </div>
    </header>
    <main className="mx-auto max-w-4xl space-y-12 px-5 py-12 text-base leading-relaxed text-muted-foreground sm:py-16">
      <section className="space-y-5">
        <p className="flex items-center gap-2 text-sm text-primary"><Bot className="size-4 shrink-0" />{t("Für Claude, Codex, LM Studio, Cursor, Windsurf, OpenClaw und Hermes")}</p>
        <h1 className="font-display text-3xl font-bold text-foreground sm:text-5xl">{t("Der lokale MCP-Server für Ihre Kaltakquise")}</h1>
        <p className="text-lg">{t("Ihr KI-Agent arbeitet mit Ihren eigenen Leads: suchen, Anrufreihenfolge planen, Gesprächsergebnisse und Rückrufe festhalten. Das LocalLift-Cockpit bleibt Ihre Oberfläche zum Telefonieren. Alles läuft auf Ihrem Rechner – ohne Konto und ohne Cloud-Datenbank.")}</p>
        <div className="flex flex-wrap gap-3">
          <Button asChild><a href="/locallift-mcp.mjs" download><Download /> {t("MCP-Server herunterladen")}</a></Button>
          <Button variant="outline" asChild><Link to="/admin">{t("Cockpit öffnen")}</Link></Button>
        </div>
        <p className="text-sm">{t("Eine einzelne Datei, kostenlos, benötigt Node.js ab Version 18.")}</p>
      </section>

      <section aria-labelledby="privacy" className="space-y-3 rounded-2xl border border-border p-6">
        <h2 id="privacy" className={h2 + " flex items-center gap-2"}><ShieldCheck className="size-6 shrink-0 text-primary" />{t("Ihre Daten bleiben bei Ihnen")}</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>{t("Der Server stellt keine Internetverbindung her und überträgt nichts an LocalLift.")}</li>
          <li>{t("Er liest und schreibt nur die LocalLift-Datei, die Sie ihm nennen.")}</li>
          <li>{t("LocalLift liefert keine Leads aus: Sie arbeiten ausschließlich mit Ihrem eigenen Bestand.")}</li>
          <li>{t("Mit einem lokalen Modell verlässt nichts Ihren Rechner. Ein Cloud-Modell erhält die Daten, die ein Werkzeug ihm zurückgibt.")}</li>
        </ul>
      </section>

      <section aria-labelledby="setup" className="space-y-5">
        <h2 id="setup" className={h2}>{t("Einrichtung in drei Schritten")}</h2>
        <ol className="list-decimal space-y-3 pl-5">
          <li>{t("Laden Sie die Datei locallift-mcp.mjs herunter und legen Sie sie in einen Ordner Ihrer Wahl.")}</li>
          <li>{t("Öffnen Sie das Cockpit, suchen Sie Ihre Betriebe und wählen Sie im Menü „Sicherung herunterladen“. Diese Datei ist Ihr Bestand. Im Laptop-Betrieb nutzen Sie stattdessen data.local/workspace.json.")}</li>
          <li>{t("Tragen Sie den Server in Ihrem KI-Programm ein und ersetzen Sie die beiden Pfade.")}</li>
        </ol>
        <Code label={t("Claude Desktop, LM Studio, Cursor, Windsurf (mcpServers)")}>{JSON_CONFIG}</Code>
        <Code label="Codex (~/.codex/config.toml)">{CODEX_CONFIG}</Code>
        <Code label="Claude Code">{CLAUDE_CODE}</Code>
        <p>{t("Andere Programme wie OpenClaw oder Hermes starten denselben Befehl als lokalen MCP-Server (stdio). Ohne --file verwendet der Server data.local/workspace.json im aktuellen Ordner.")}</p>
        <p>{t("Sagen Sie Ihrem Agenten danach zum Beispiel: „Zeig mir meine fälligen Rückrufe und öffne LocalLift im Power-Dialer.“")}</p>
      </section>

      <section aria-labelledby="tools" className="space-y-5">
        <h2 id="tools" className={h2}>{t("Was Ihr Agent damit tun kann")}</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          {TOOLS.map(([name, text]) => <div key={name} className="min-w-0 rounded-xl border border-border p-4">
            <dt className="break-words font-mono text-sm text-foreground">{name}</dt>
            <dd className="mt-1 text-sm">{t(text)}</dd>
          </div>)}
        </dl>
      </section>

      <section aria-labelledby="faq" className="space-y-5">
        <h2 id="faq" className={h2}>{t("Häufige Fragen")}</h2>
        {FAQ.map(([q, a]) => <div key={q} className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">{t(q)}</h3>
          <p>{t(a)}</p>
        </div>)}
      </section>
    </main>
    <footer className="border-t border-border px-5 py-6">
      <nav aria-label={t("Rechtliche Informationen")} className="mx-auto flex max-w-4xl flex-wrap gap-6 text-sm">
        <Link to="/">LocalLift</Link><Link to="/impressum">{t("Impressum")}</Link><Link to="/datenschutz">{t("Datenschutz")}</Link>
      </nav>
    </footer>
  </div>;
}
