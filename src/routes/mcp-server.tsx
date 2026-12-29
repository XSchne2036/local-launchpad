import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bot,
  CalendarClock,
  Check,
  Copy,
  Download,
  Globe,
  LayoutGrid,
  Mic,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wand2,
} from "lucide-react";
import { LanguageSwitch } from "@/components/language-switch";
import { Button } from "@/components/ui/button";
import { t, useI18n } from "@/lib/i18n";
import { mcpInstallLinks } from "@/lib/mcp-install-links";

const CLIENTS: [string, string, string][] = [
  ["LM Studio / Bionic", "Einrichtungsbutton · lokaler MCP-Host ab 0.3.17 (Build 10). Ein Modell mit Werkzeug-Unterstützung wählen.", "https://lmstudio.ai/docs/app/mcp"],
  ["Cursor", "Einrichtungsbutton · lokale MCP-Server in den MCP-Einstellungen.", "https://cursor.com/fr/docs/mcp/install-links"],
  ["VS Code / GitHub Copilot", "Einrichtungsbutton · MCP-Werkzeuge im Agent-Modus aktivieren.", "https://code.visualstudio.com/api/extension-guides/ai/mcp"],
  ["Claude Desktop", "Lokale Konfiguration · kein Web-Connector. Ein Desktop-Erweiterungspaket wird hier noch nicht angeboten.", "https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop"],
  ["Claude Code", "Einrichtung per Terminal-Befehl · siehe Anleitung unten.", "https://code.claude.com/docs/en/mcp"],
  ["Codex (CLI / IDE)", "Einrichtung über config.toml · siehe Anleitung unten.", "https://developers.openai.com/learn/docs-mcp"],
  ["Windsurf / Cascade", "Lokale Konfiguration über die MCP-Einstellungen; danach aktualisieren.", "https://docs.devin.ai/windsurf/plugins/cascade/mcp"],
  ["OpenClaw", "Lokaler Server unter mcp.servers mit command und args; ältere Setups gegebenenfalls über mcporter.", "https://docs.openclaw.ai/cli/mcp/transports"],
  ["Hermes Agent", "Lokaler Server unter mcp_servers in ~/.hermes/config.yaml mit command und args.", "https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/user-guide/features/mcp.md"],
];

const URL = "https://locallift.mrermin.de/mcp-server";
const TITLE = "MCP-Server für Kaltakquise: LocalLift mit Claude, Codex & LM Studio";
const DESCRIPTION = "Lokaler MCP-Server für LocalLift: KI-Agenten wie Claude, Codex, LM Studio, Cursor oder Windsurf arbeiten offline mit Ihren eigenen Leads, Notizen und Rückrufen – ohne Cloud-Datenbank.";

const FEATURES: [typeof LayoutGrid, string, string][] = [
  [LayoutGrid, "Fertiges Callcenter-Cockpit", "Liste, Pipeline und Power-Dialer (Pro) sind sofort einsatzbereit. Ihr KI-Agent öffnet die passende Ansicht, Sie telefonieren selbst."],
  [PhoneCall, "245 Länder, Handy oder Festnetz", "Rufnummern werden automatisch geprüft und international formatiert. Anruf-, WhatsApp- und Google-Maps-Links sind direkt fertig."],
  [CalendarClock, "Termin-Magnet ohne Popups", "Fällige Rückrufe rutschen automatisch nach oben. Ihr Agent nennt die Reihenfolge, sodass kein Rückruf untergeht."],
  [Mic, "Sprach-Debrief & KI-Pitch", "Nach dem Gespräch einsprechen statt tippen: Ergebnis, Notiz und Rückruf werden erst nach Ihrer Prüfung gespeichert."],
  [Globe, "Website-Entwurf mit einem Klick", "Erzeugt den passenden MrErmin-Link mit Sprache, Ort und Geschäftstyp – ideal für Betriebe ohne Website."],
  [ShieldCheck, "Echt lokal, ohne Cloud-Zwang", "Kein Konto, keine Cloud-Datenbank, keine Weitergabe von Leads. Sicherungen und Übergabe-Dateien bleiben verschlüsselt auf Ihrem Gerät."],
];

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
  ["Brauche ich ein Installations-Skript?", "Nein. Der Server ist nur eine einzelne Datei ohne weitere Pakete oder Admin-Rechte. Am einfachsten geben Sie Ihrem KI-Agenten die fertige Vorlage von oben – er lädt die Datei, prüft Node.js und trägt den Server direkt ein."],
  ["Braucht der MCP-Server Internet?", "Nein. Er läuft auf Ihrem Rechner, stellt selbst keine Verbindung ins Internet her und liest und schreibt nur Ihre eigene LocalLift-Datei. Internet brauchen Sie einmal zum Herunterladen und immer dann, wenn Sie im Cockpit neue Betriebe über die Google-Suche holen."],
  ["Bekomme ich Leads von LocalLift?", "Nein. LocalLift gibt keine Kundendaten heraus. Sie bauen Ihren eigenen Bestand auf: mit der Suche im Cockpit oder mit Betrieben, die Ihr KI-Agent aus Ihren eigenen Listen hinzufügt."],
  ["Sieht mein KI-Anbieter meine Leads?", "Das hängt von Ihrem KI-Programm ab. Ein lokales Modell in LM Studio oder Ollama verarbeitet alles auf Ihrem Rechner. Ein Cloud-Modell wie Claude oder Codex erhält die Daten, die ein Werkzeug ihm zurückgibt, und verarbeitet sie beim jeweiligen Anbieter."],
  ["Ruft die KI selbst an?", "Nein. Der Agent bereitet vor, sortiert und dokumentiert. Den Anruf starten Sie selbst im Cockpit – per Telefon, WhatsApp oder Videocall."],
  ["Wie kommen die Änderungen ins Cockpit?", "Im Laptop-Betrieb über „Lokal abgleichen“, sonst über „Daten importieren“ mit der Datei, die der Agent bearbeitet hat. Der Import führt zusammen und überschreibt nichts blind: Ein Rückruftermin oder eine Kundenantwort, die im Cockpit schon eingetragen ist, bleibt bestehen."],
  ["Mit welchen Programmen funktioniert das?", "Die aufgeführten Programme dokumentieren lokale MCP-Server (stdio). LocalLift stellt dafür 9 Werkzeuge bereit. Das Protokoll ist automatisiert getestet; echte Verbindungen mit jedem einzelnen Programm sind noch nicht geprüft. Ollama ist ein Modell-Dienst und braucht einen MCP-fähigen Agenten als Vermittler."],
];

const AGENT_PROMPT = `Bitte richte mir den lokalen LocalLift-MCP-Server auf diesem Rechner ein:
1. Prüfe, ob Node.js Version 18 oder neuer installiert ist (sonst sag mir kurz Bescheid).
2. Lade https://locallift.mrermin.de/locallift-mcp.mjs in einen Ordner herunter (z. B. ~/locallift-mcp/locallift-mcp.mjs).
3. Frag mich nach dem Pfad meiner LocalLift-Datei (workspace.json). Falls ich noch keine Sicherung habe, nimm einfach ~/locallift-mcp/workspace.json – der Server legt sie beim ersten Speichern automatisch an.
4. Trage den Server unter dem Namen "locallift" als lokalen stdio-MCP-Server in deiner Konfiguration ein:
   node <pfad-zu>/locallift-mcp.mjs --file <pfad-zu>/workspace.json
5. Teste die Verbindung mit dem Werkzeug workspace_summary und sag mir, wie viele Leads in der Datei sind.`;

const EXAMPLE_PROMPTS: [string, string][] = [
  ["Rückrufe & Dialer", "Zeig mir meine fälligen Rückrufe und öffne LocalLift im Power-Dialer."],
  ["Tagesüberblick", "Wie ist der Stand heute? Nenne mir offene Leads, fällige Rückrufe und meine Anrufe von heute."],
  ["Eigene Liste anlegen", "Füge diese Betriebe aus meiner eigenen Liste hinzu und vermeide Dubletten: [Name, Telefon, Ort, Land]."],
  ["Nummer prüfen", "Prüfe diese Telefonnummer und sag mir, ob es Handy oder Festnetz ist: +41 79 123 45 67."],
  ["Website-Entwurf", "Erstelle einen MrErmin-Website-Entwurfslink für diesen Betrieb und fasse meine letzten Notizen dazu zusammen."],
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
const NODE_CHECK = `node -v`;
const VERIFY_PROMPT = `Nutze das LocalLift-Werkzeug workspace_summary und sag mir, wie viele Leads in meiner Datei sind.`;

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

function Code({ label, hint, children }: { label: string; hint?: string; children: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(children);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return <figure className="min-w-0 space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="min-w-0">
        <figcaption className="text-sm font-medium text-foreground">{label}</figcaption>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <Button type="button" variant="outline" size="sm" onClick={copy}>
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        {copied ? t("Kopiert") : t("Kopieren")}
      </Button>
    </div>
    <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-border bg-muted p-4 text-xs leading-relaxed text-foreground"><code>{children}</code></pre>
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
    <main className="mx-auto max-w-4xl space-y-14 px-5 py-12 text-base leading-relaxed text-muted-foreground sm:py-16">
      <section className="space-y-5">
        <p className="flex items-center gap-2 text-sm text-primary"><Bot className="size-4 shrink-0" />{t("Für LM Studio / Bionic, Claude, Codex, Cursor, VS Code, Windsurf, OpenClaw & Hermes")}</p>
        <h1 className="font-display text-3xl font-bold text-foreground sm:text-5xl">{t("Der lokale MCP-Server für Ihre Kaltakquise")}</h1>
        <p className="text-lg">{t("Sparen Sie sich das eigene CRM: Ihr KI-Agent sucht, plant Rückrufe und dokumentiert Gespräche – und öffnet das fertige LocalLift-Cockpit für jeden Anruf. Alles läuft lokal auf Ihrem Rechner, ohne Konto und ohne Cloud-Datenbank.")}</p>
        <div className="flex flex-wrap gap-3">
          <Button asChild><a href="/locallift-mcp.mjs" download><Download /> {t("MCP-Server herunterladen")}</a></Button>
          <Button variant="outline" asChild><Link to="/admin">{t("Cockpit öffnen")}</Link></Button>
          <Button variant="ghost" asChild><a href="#setup">{t("Zur Einrichtung")}</a></Button>
        </div>
        <p className="text-sm">{t("Eine einzelne Datei, kostenlos, benötigt Node.js ab Version 18. Cockpit, Suche, Pipeline & MCP-Server sind gratis; der Power-Dialer kostet als Pro einmalig 29 €.")}</p>
      </section>

      <section aria-labelledby="features" className="space-y-5">
        <div className="space-y-2">
          <h2 id="features" className={h2 + " flex items-center gap-2"}><Sparkles className="size-6 shrink-0 text-primary" />{t("Warum LocalLift statt Eigenbau?")}</h2>
          <p>{t("Statt Ihrem KI-Agenten mühsam ein eigenes Dialer-System zu basteln, bekommen Sie die komplette Oberfläche für Anrufe, Rückrufe und Datenschutz sofort fertig dazu.")}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([Icon, title, text]) => <div key={title} className="min-w-0 space-y-2 rounded-2xl border border-border bg-card p-5">
            <Icon className="size-5 text-primary" />
            <h3 className="font-semibold text-foreground">{t(title)}</h3>
            <p className="text-sm">{t(text)}</p>
          </div>)}
        </div>
      </section>

      <section aria-labelledby="clients" className="space-y-5">
        <h2 id="clients" className={h2}>{t("Ihr KI-Agent. Ihr sichtbares Cockpit.")}</h2>
        <p>{t("9 Werkzeuge statt Eigenbau: eigene Leads durchsuchen, Rückrufe sortieren, Ergebnisse speichern und das Cockpit öffnen. Sie sehen LocalLift im Browser und starten Ihre Anrufe selbst.")}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CLIENTS.map(([name, text, source]) => <article key={name} className="min-w-0 space-y-3 rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground">{name}</h3>
            <p className="text-sm">{t(text)}</p>
            <a href={source} target="_blank" rel="noopener noreferrer" className="text-xs text-primary underline underline-offset-4">{t("Offizielle MCP-Dokumentation")}: {name}</a>
          </article>)}
        </div>
        <p className="text-sm">{t("Kompatibilität nach dokumentierter stdio-Unterstützung, keine Zertifizierung oder Partnerschaft. Das LocalLift-Protokoll ist automatisiert getestet; Verbindungen in den einzelnen KI-Programmen sind noch nicht durchgängig erprobt.")}</p>
        <p className="text-sm">{t("Ollama ist kein MCP-Client: Nutzen Sie Ollama-Modelle über einen MCP-fähigen Agenten wie Hermes. Bionic gehört zu LM Studio und bekommt keinen separaten Server. Reine Web-Connectoren können diese lokale Datei nicht starten.")}</p>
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

      <section aria-labelledby="setup" className="space-y-8">
        <div className="space-y-2">
          <h2 id="setup" className={h2}>{t("So richten Sie den MCP-Server ein")}</h2>
          <p>{t("Es gibt kein kompliziertes Installations-Programm – der Server ist nur eine einzelne Datei (locallift-mcp.mjs). Wählen Sie den Weg, der Ihnen lieber ist:")}</p>
        </div>

        <InstallButtons />

        <div className="space-y-4 rounded-2xl border border-primary/40 bg-card p-6">
          <h3 className="flex items-center gap-2 text-xl font-semibold text-foreground"><Wand2 className="size-5 shrink-0 text-primary" />{t("Weg 1 (empfohlen): Vom KI-Agenten einrichten lassen")}</h3>
          <p className="text-sm">{t("Wenn Sie Codex, Claude Code, Cursor, Windsurf oder OpenClaw nutzen, können Sie die Einrichtung komplett abgeben. Kopieren Sie diese Anweisung und fügen Sie sie einfach in Ihren Agenten ein:")}</p>
          <Code label={t("Fertige Anweisung für Ihren KI-Agenten")}>{t(AGENT_PROMPT)}</Code>
          <p className="text-sm">{t("Danach müssen Sie nur noch Ihr KI-Programm einmal neu starten – fertig.")}</p>
        </div>

        <div className="space-y-5 rounded-2xl border border-border p-6">
          <h3 className="flex items-center gap-2 text-xl font-semibold text-foreground"><Terminal className="size-5 shrink-0 text-primary" />{t("Weg 2: Selbst Schritt für Schritt einrichten")}</h3>
          <ol className="list-decimal space-y-4 pl-5">
            <li>
              <strong className="text-foreground">{t("Node.js prüfen (ab Version 18):")}</strong>{" "}
              {t("Öffnen Sie ein Terminal (oder die Eingabeaufforderung unter Windows) und tippen Sie den Befehl unten ein. Wenn noch kein Node.js vorhanden ist, laden Sie die LTS-Version auf nodejs.org herunter.")}
              <div className="mt-2"><Code label={t("Versionsprüfung")}>{NODE_CHECK}</Code></div>
            </li>
            <li>
              <strong className="text-foreground">{t("Server-Datei speichern:")}</strong>{" "}
              {t("Laden Sie locallift-mcp.mjs herunter und legen Sie sie in einen festen Ordner, z. B. C:\\Users\\IhrName\\locallift\\locallift-mcp.mjs (Windows) oder ~/locallift/locallift-mcp.mjs (macOS/Linux).")}
            </li>
            <li>
              <strong className="text-foreground">{t("Eigene Daten-Datei bereitlegen:")}</strong>{" "}
              {t("Öffnen Sie das Cockpit, suchen Sie Ihre Betriebe und wählen Sie im Menü „Sicherung herunterladen“ (ohne Passwort, damit der lokale Server sie lesen kann). Im Laptop-Betrieb nutzen Sie direkt data.local/workspace.json.")}
            </li>
            <li>
              <strong className="text-foreground">{t("In Ihrem KI-Programm eintragen:")}</strong>{" "}
              {t("Ersetzen Sie in dem passenden Block unten /pfad/zu/... durch Ihre echten Dateipfade (unter Windows mit doppeltem Backslash \\\\ oder normalem Schrägstrich /).")}
            </li>
          </ol>
          <div className="space-y-5 pt-2">
            <Code
              label={t("Claude Desktop, LM Studio, Cursor, Windsurf (mcpServers)")}
              hint={t("Claude Desktop: Einstellungen → Entwickler → Konfiguration bearbeiten. LM Studio: Program → MCP-JSON bearbeiten. Cursor/Windsurf: MCP-Einstellungen.")}
            >{JSON_CONFIG}</Code>
            <Code
              label="Codex (~/.codex/config.toml)"
              hint={t("Einfach an die Datei ~/.codex/config.toml anhängen (unter Windows %USERPROFILE%\\.codex\\config.toml).")}
            >{CODEX_CONFIG}</Code>
            <Code
              label="Claude Code"
              hint={t("Einmalig im Terminal ausführen.")}
            >{CLAUDE_CODE}</Code>
          </div>
          <p className="text-sm">{t("Andere Programme wie OpenClaw oder Hermes starten denselben Befehl als lokalen MCP-Server (stdio). Ohne --file verwendet der Server data.local/workspace.json im aktuellen Ordner.")}</p>
        </div>

        <div className="space-y-3 rounded-2xl border border-border bg-muted/40 p-6">
          <h3 className="text-lg font-semibold text-foreground">{t("So prüfen Sie, ob es funktioniert")}</h3>
          <p className="text-sm">{t("Starten Sie Ihr KI-Programm nach dem Eintragen einmal neu und schicken Sie diese Frage:")}</p>
          <Code label={t("Kurzer Verbindungstest")}>{t(VERIFY_PROMPT)}</Code>
          <p className="text-sm">{t("Wenn der Agent mit der Anzahl Ihrer Leads antwortet (auch 0 bei einer neuen Datei), ist alles einsatzbereit.")}</p>
        </div>
      </section>

      <section aria-labelledby="prompts" className="space-y-5">
        <h2 id="prompts" className={h2}>{t("Was Sie Ihrem Agenten im Alltag sagen können")}</h2>
        <div className="grid gap-4">
          {EXAMPLE_PROMPTS.map(([label, text]) => <Code key={label} label={t(label)}>{t(text)}</Code>)}
        </div>
      </section>

      <section aria-labelledby="tools" className="space-y-5">
        <h2 id="tools" className={h2}>{t("Alle 9 Werkzeuge im Überblick")}</h2>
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

function InstallButtons() {
  const { t } = useI18n();
  const [serverPath, setServerPath] = useState("");
  const [workspacePath, setWorkspacePath] = useState("");
  const links = mcpInstallLinks(serverPath, workspacePath);
  return <div className="space-y-4 rounded-2xl border border-primary/40 bg-card p-6">
    <h3 className="text-xl font-semibold text-foreground">{t("Per Button in LM Studio, Cursor oder VS Code hinzufügen")}</h3>
    <p className="text-sm">{t("Zuerst Node.js installieren und die Server-Datei herunterladen. Tragen Sie dann die vollständigen Pfade auf Ihrem Rechner ein. Der Button öffnet Ihr installiertes KI-Programm zur Bestätigung – er lädt keine Datei herunter und installiert kein Node.js.")}</p>
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="min-w-0 space-y-2 text-sm font-medium text-foreground">{t("Vollständiger Pfad zur Server-Datei (.mjs)")}
        <input className="w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2 font-mono text-xs" value={serverPath} onChange={e => setServerPath(e.target.value)} placeholder="C:\Users\Alex\locallift-mcp.mjs" autoComplete="off" spellCheck={false} />
      </label>
      <label className="min-w-0 space-y-2 text-sm font-medium text-foreground">{t("Vollständiger Pfad zu Ihren Daten (.json)")}
        <input className="w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2 font-mono text-xs" value={workspacePath} onChange={e => setWorkspacePath(e.target.value)} placeholder="C:\Users\Alex\workspace.json" autoComplete="off" spellCheck={false} />
      </label>
    </div>
    <p className="text-xs">{t("macOS/Linux: /Users/alex/locallift-mcp.mjs bzw. /home/alex/workspace.json. Kein ~ verwenden. Eine neue Daten-Datei wird erst beim ersten Speichern angelegt. Die Pfade bleiben auf dieser Seite; wir senden sie an keinen Webdienst.")}</p>
    <div className="flex flex-wrap gap-3">
      {([["lmstudio", "In LM Studio hinzufügen"], ["cursor", "In Cursor hinzufügen"], ["vscode", "In VS Code hinzufügen"]] as const).map(([key, label]) => links
        ? <Button key={key} asChild variant={key === "lmstudio" ? "default" : "outline"}><a href={links[key]}>{t(label)}</a></Button>
        : <Button key={key} disabled variant={key === "lmstudio" ? "default" : "outline"}>{t(label)}</Button>)}
    </div>
    {!links && <p className="text-sm" role="status">{t("Bitte beide vollständigen Dateipfade eintragen, damit die Buttons freigeschaltet werden.")}</p>}
    <p className="text-sm">{t("Kein Fenster geöffnet? Prüfen Sie, ob das Programm installiert ist und Ihr Browser das Öffnen erlaubt. Alternativ kopieren Sie die Konfiguration. Für Claude Desktop, Claude Code, Codex, Windsurf, OpenClaw und Hermes haben wir keinen passenden lokalen Einrichtungslink bestätigt; nutzen Sie die Anleitung oder Ihren Agenten.")}</p>
    {links && <Code label={t("Konfiguration mit Ihren Dateipfaden")}>{links.json}</Code>}
    <p className="text-xs">{t("Button-Formate laut Hersteller-Dokumentation: ")}<a className="underline" href="https://lmstudio.ai/docs/app/mcp/deeplink" target="_blank" rel="noopener noreferrer">LM Studio</a> · <a className="underline" href="https://cursor.com/fr/docs/mcp/install-links" target="_blank" rel="noopener noreferrer">Cursor</a> · <a className="underline" href="https://code.visualstudio.com/api/extension-guides/ai/mcp" target="_blank" rel="noopener noreferrer">VS Code</a></p>
  </div>;
}
