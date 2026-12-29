import logo from "@/assets/mrermin_logo.png.asset.json";
import { t, useI18n } from "@/lib/i18n";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PRO } from "@/lib/license";
import { LanguageSwitch } from "@/components/language-switch";
import heroBg from "@/assets/hero-bg.jpg";
import { Button } from "@/components/ui/button";
import {
  MapPin, Sparkles, Globe, ShieldCheck, Rocket, Languages,
  Bot, LineChart, Lock, ArrowRight, Check, Star, Zap,
  Building2, Scale, PhoneOff, MessageCircleQuestion, Mail,
} from "lucide-react";

const scrollTo = (id: string) => (e: React.MouseEvent) => {
  e.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
};
export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: t("LocalLift — Privacy-First CRM für Ihre Akquise") },
      { name: "description", content: t("Offline-First CRM mit lokal gespeicherten Leads, Power-Dialer und Gesprächsnotizen. Ihre Kundendaten bleiben unter Ihrer Kontrolle.") },
      { property: "og:title", content: t("LocalLift — Privacy-First CRM für Ihre Akquise") },
      { property: "og:description", content: t("Offline-First CRM mit lokal gespeicherten Leads, Power-Dialer und Gesprächsnotizen. Ihre Kundendaten bleiben unter Ihrer Kontrolle.") },
      { property: "og:url", content: "https://locallift.mrermin.de/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "canonical", href: "https://locallift.mrermin.de/" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "LocalLift",
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          url: "https://locallift.mrermin.de/",
          offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        }),
      },
    ],
  }),
});

function Landing() {
  const { t } = useI18n();
  return (
    <div id="top" className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <Nav />
      <Hero />
      <Privacy />
      <LogosStrip />
      <HowItWorks />
      <Features />
      <AgentCockpit />
      <Compliance />
      <Multilingual />
      <Pricing />
      <Operator />
      <CTA />
      <Footer />
    </div>
  );
}

function Nav() {
  const { t } = useI18n();
  return (
    <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl bg-background/60 border-b border-border">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between">
        <a href="#top" onClick={scrollTo("top")} className="flex items-center gap-2 font-display font-bold text-lg">
          <img src={logo.url} alt="Mr. Ermin" width={32} height={32} className="size-8 rounded-lg bg-white object-contain" />
          LocalLift
        </a>
        <nav className="hidden lg:flex items-center gap-4 text-sm text-muted-foreground">
          <a href="#how" onClick={scrollTo("how")} className="hover:text-foreground transition">{t("So funktioniert's")}</a>
          <a href="#features" onClick={scrollTo("features")} className="hover:text-foreground transition">Features</a>
          <a href="#privacy" onClick={scrollTo("privacy")} className="hover:text-foreground transition">{t("Datenschutz")}</a>
          <a href="#pricing" onClick={scrollTo("pricing")} className="hover:text-foreground transition">{t("Preise")}</a>
          <a href="#languages" onClick={scrollTo("languages")} className="hover:text-foreground transition">{t("Sprachen")}</a>
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitch />
          <Link to="/admin" className="text-sm text-muted-foreground hover:text-foreground transition hidden xl:block">{t("Akquise-Cockpit")}</Link>
          <Button asChild><Link to="/admin">{t("Admin öffnen")}</Link></Button>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  const { t } = useI18n();
  return (
    <section className="relative pt-40 pb-32 px-6">
      <img
        src={heroBg}
        alt=""
        width={1920}
        height={1280}
        className="absolute inset-0 w-full h-full object-cover opacity-40 -z-10"
      />
      <div className="absolute inset-0 grid-bg -z-10" />
      <div className="absolute inset-x-0 top-0 h-[600px] -z-10" style={{ background: "var(--gradient-hero)" }} />

      <div className="max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border bg-card/40 backdrop-blur text-xs text-muted-foreground mb-8">
          <span className="size-1.5 rounded-full bg-accent animate-pulse-glow" />
          Privacy-First CRM · {t("Offline-First")}</div>
        <h1 className="text-5xl md:text-7xl font-bold leading-[1.05] tracking-tight">
          {t("Ihre Akquise. Ihre Daten.")}<br />
          <span className="text-gradient">{t("Auch ohne Internet.")}</span>
        </h1>
        <p className="mt-7 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          {t("Leads, Power-Dialer und Gesprächsnotizen in einem Offline-First CRM. Arbeiten Sie lokal weiter und entscheiden Sie selbst, welche Daten Sie weitergeben.")}</p>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button asChild className="group"><Link to="/admin">
            {t("Jetzt starten")}<ArrowRight className="size-4 group-hover:translate-x-1 transition" />
          </Link></Button>
          <Button variant="outline" asChild><Link to="/admin">
            {t("Beispielleads ansehen")}</Link></Button>
        </div>

        <ul aria-label={t("Darauf können Sie sich verlassen")} className="mt-8 flex flex-wrap justify-center gap-2 text-xs text-muted-foreground">
          {([[Lock, "Kundendaten lokal auf Ihrem Gerät"], [Zap, "Funktioniert offline"], [ShieldCheck, "Keine Kontopflicht"], [Check, "Sicherung mit Passwort verschlüsselbar"]] as const).map(([Icon, label]) => <li key={label} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/40 px-3 py-1.5 backdrop-blur"><Icon className="size-3.5 text-accent" />{t(label)}</li>)}
        </ul>
        <p className="mt-4 text-xs text-muted-foreground"><Link to="/datenschutz" className="underline underline-offset-4">{t("Datenschutzerklärung")}</Link> · <Link to="/impressum" className="underline underline-offset-4">{t("Impressum")}</Link></p>

        <div className="mt-20 relative">
          <div className="absolute inset-0 bg-gradient-primary opacity-20 blur-3xl rounded-full" />
          <DashboardMock />
        </div>
      </div>
    </section>
  );
}

function DashboardMock() {
  const { t } = useI18n();
  const sites = [
    { name: "Friseur Müller", city: "Berlin", status: "Live", color: "bg-accent" },
    { name: "Pizzeria Roma", city: "München", status: t("Generiert"), color: "bg-primary" },
    { name: "Auto Schmidt", city: "Hamburg", status: t("Claim offen"), color: "bg-muted-foreground" },
    { name: "Dr. Weber Praxis", city: "Köln", status: "Live", color: "bg-accent" },
  ];
  return (
    <div className="relative mx-auto max-w-4xl rounded-2xl border border-border bg-card/80 backdrop-blur-xl shadow-elegant p-6 text-left animate-float">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="size-3 rounded-full bg-destructive/60" />
          <div className="size-3 rounded-full bg-accent/60" />
          <div className="size-3 rounded-full bg-primary/60" />
        </div>
        <div className="text-xs text-muted-foreground">{t("Illustration · Beispieldaten")}</div>
        <div className="text-xs px-2 py-1 rounded-md bg-secondary text-muted-foreground">{t("Lokal auf Ihrem Gerät")}</div>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {sites.map((s) => (
          <div key={s.name} className="flex items-center justify-between p-4 rounded-xl bg-secondary/50 border border-border hover:border-primary/40 transition">
            <div>
              <div className="font-medium text-sm">{s.name}</div>
              <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <MapPin className="size-3" />{s.city}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`size-2 rounded-full ${s.color}`} />
              <span className="text-xs text-muted-foreground">{s.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Privacy() {
  const { t } = useI18n();
  const items = [
    { icon: Lock, title: t("Lokal statt zentral"), text: t("Leads und Gesprächsnotizen werden im Browser auf Ihrem Gerät gespeichert, nicht in einer zentralen CRM-Datenbank. Sichern Sie sie regelmäßig per Export.") },
    { icon: Zap, title: t("Weiterarbeiten ohne Internet"), text: t("Nach Installation und erstem Online-Öffnen der veröffentlichten App bleiben gespeicherte Leads, Dialer, Notizen und Rückrufe offline verfügbar. Telefonate brauchen Telefonnetz; WhatsApp braucht Internet.") },
    { icon: ShieldCheck, title: t("Sie entscheiden über die Weitergabe"), text: t("Exportieren und teilen Sie Sicherungen selbst. Die verschlüsselte Sicherung wird auf Ihrem Gerät mit Ihrem Passwort geschützt; einfache Exporte und das Tagesergebnis bleiben lesbar. Geben Sie sie nur an berechtigte Personen weiter.") },
  ];
  return <section id="privacy" className="px-6 py-24 border-y border-border bg-card/20">
    <div className="max-w-6xl mx-auto">
      <div className="max-w-3xl mb-10">
        <div className="flex items-center gap-2 text-accent text-sm mb-4"><ShieldCheck className="size-5" />Privacy-First CRM</div>
        <h2 className="text-3xl md:text-5xl font-bold mb-5">{t("Ihre Kundendaten gehören Ihnen.")}</h2>
        <p className="text-lg text-muted-foreground">{t("Keine Pflicht, Ihre Kundenliste zentral zu hosten. Lokale Verwaltung zuerst, externe Dienste nur für die Aktionen, die Sie auslösen.")}</p>
      </div>
      <div className="grid md:grid-cols-3 gap-5">
        {items.map((item) => <article key={item.title} className="rounded-2xl border border-border bg-background/50 p-6">
          <item.icon className="size-7 text-accent mb-4" />
          <h3 className="font-semibold text-lg mb-3">{item.title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{item.text}</p>
        </article>)}
      </div>
      <div className="mt-6 grid md:grid-cols-2 gap-5">
        <div className="p-6 rounded-2xl border border-border">
          <h3 className="font-semibold mb-3">{t("Transparent über die Grenzen")}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{t("Google-Suche, KI-Pitch, Website-Builder und E-Mail benötigen Internet und verarbeiten die dafür übermittelten Daten über Server bzw. externe Anbieter. Lokale Speicherung allein bedeutet weder Verschlüsselung noch automatische DSGVO-Konformität.")}</p>
        </div>
        <div className="p-6 rounded-2xl border border-border">
          <span className="inline-block text-xs text-muted-foreground bg-secondary px-3 py-1 rounded-full mb-3">{t("Teilweise umgesetzt")}</span>
          <h3 className="font-semibold mb-3">{t("Unser Ziel: Zero-Knowledge CRM")}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{t("Ergebnisse lassen sich bereits Ende-zu-Ende-verschlüsselt vom Agenten an die Firma übergeben: Nur das gekoppelte Gerät der Firma kann die Datei öffnen, und Sie senden sie selbst. Accounts und eine automatische Übertragung per Relay oder P2P sind noch nicht umgesetzt.")}</p>
        </div>
      </div>
    </div>
  </section>;
}

function LogosStrip() {
  const { t } = useI18n();
  const items = [t("Friseure"), t("Restaurants"), t("Handwerker"), t("Zahnärzte"), t("Werkstätten"), t("Cafés"), t("Boutiquen")];
  return (
    <section className="py-16 px-6 border-y border-border">
      <p className="text-center text-xs uppercase tracking-widest text-muted-foreground mb-8">
        {t("Funktioniert für jede lokale Branche")}</p>
      <div className="max-w-5xl mx-auto flex flex-wrap justify-center gap-x-12 gap-y-4">
        {items.map((i) => (
          <span key={i} className="font-display text-xl text-muted-foreground/60 hover:text-foreground transition">{i}</span>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  const { t } = useI18n();
  const steps = [
    { icon: MapPin, title: t("Scannen"), text: t("Google Maps Scraper findet lokale Unternehmen ohne eigene Website in jeder Stadt.") },
    { icon: Sparkles, title: t("Generieren"), text: t("KI erstellt moderne Landingpage mit Hero, Leistungen, Bewertungen & Kontaktformular.") },
    { icon: ShieldCheck, title: t("Claimen"), text: t("Geschäftsinhaber meldet sich mit Google an und übernimmt die Seite in unter einer Minute.") },
  ];
  return (
    <section id="how" className="py-32 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-20">
          <div className="text-sm text-accent uppercase tracking-widest mb-3">{t("So funktioniert's")}</div>
          <h2 className="text-4xl md:text-5xl font-bold">{t("Drei Schritte, voll automatisch.")}</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((s, i) => (
            <div key={s.title} className="relative p-8 rounded-2xl border border-border bg-card/40 backdrop-blur hover:border-primary/40 transition group">
              <div className="absolute -top-3 -left-3 size-10 rounded-xl bg-gradient-primary grid place-items-center shadow-glow text-primary-foreground font-bold">
                {i + 1}
              </div>
              <s.icon className="size-8 text-accent mb-5" />
              <h3 className="text-xl font-semibold mb-2">{s.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Features() {
  const { t } = useI18n();
  const features = [
    { icon: Bot, title: t("KI-Content"), text: t("Hero, About, Leistungen & SEO-Texte automatisch generiert.") },
    { icon: Globe, title: t("Website mit MrErmin"), text: t("Die Website für Ihren Kunden entsteht im MrErmin-Builder auf mrermin.de.") },
    { icon: Lock, title: "Lead Lock", text: t("Eingehende Anfragen werden bis zum Claim sicher gespeichert.") },
    { icon: LineChart, title: "Admin Dashboard", text: t("Alle Sites, Claims, Leads & Conversions auf einen Blick.") },
    { icon: Zap, title: t("Blitzschnell"), text: t("Statische Generierung, Edge-Deployment, < 1s Ladezeit.") },
    { icon: Rocket, title: "Auto SEO", text: t("Schema.org, hreflang, Sitemaps & Meta-Tags automatisch.") },
  ];
  return (
    <section id="features" className="py-32 px-6 bg-card/20 border-y border-border">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-20">
          <div className="text-sm text-accent uppercase tracking-widest mb-3">Features</div>
          <h2 className="text-4xl md:text-5xl font-bold">{t("Alles, was eine lokale Seite braucht.")}</h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div key={f.title} className="p-6 rounded-2xl border border-border bg-background/40 hover:bg-card transition group">
              <div className="size-11 rounded-xl bg-secondary grid place-items-center mb-4 group-hover:bg-gradient-primary transition">
                <f.icon className="size-5 text-accent group-hover:text-primary-foreground transition" />
              </div>
              <h3 className="font-semibold mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Multilingual() {
  const { t } = useI18n();
  const langs = [
    { flag: "🇩🇪", name: "Deutsch", url: "DE" },
    { flag: "🇬🇧", name: "English", url: "EN" },
  ];
  return (
    <section id="languages" className="py-32 px-6">
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
        <div>
          <Languages className="size-10 text-accent mb-5" />
          <h2 className="text-4xl md:text-5xl font-bold mb-5">{t("Zwei Sprachen.")}<br />{t("Ein System.")}</h2>
          <p className="text-muted-foreground text-lg">
            {t("Deutsch und Englisch. Englisch als Standard, jederzeit umschaltbar.")}</p>
        </div>
        <div className="space-y-3">
          {langs.map((l) => (
            <div key={l.name} className="flex items-center justify-between p-5 rounded-xl border border-border bg-card/40 backdrop-blur hover:border-primary/40 transition">
              <div className="flex items-center gap-4">
                <span className="text-3xl">{l.flag}</span>
                <div>
                  <div className="font-medium">{l.name}</div>
                  <code className="text-xs text-muted-foreground">{l.url}</code>
                </div>
              </div>
              <Check className="size-5 text-accent" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AgentCockpit() {
  const { t } = useI18n();
  return <section aria-labelledby="agent-cockpit" className="border-y border-border bg-card/20 px-6 py-24">
    <div className="mx-auto max-w-5xl space-y-6">
      <p className="flex items-center gap-2 text-sm text-accent"><Bot className="size-5" />{t("Kostenloser lokaler MCP-Server")}</p>
      <h2 id="agent-cockpit" className="text-3xl font-bold md:text-5xl">{t("Ihr KI-Agent. Ihr sichtbares Cockpit.")}</h2>
      <p className="max-w-3xl text-lg text-muted-foreground">{t("9 Werkzeuge statt Eigenbau: eigene Leads durchsuchen, Rückrufe sortieren, Ergebnisse speichern und das Cockpit öffnen. Sie sehen LocalLift im Browser und starten Ihre Anrufe selbst.")}</p>
      <ul className="flex flex-wrap gap-2" aria-label={t("Programme mit lokaler MCP-Unterstützung")}>
        {["LM Studio / Bionic", "Claude Desktop", "Claude Code", "Codex", "Cursor", "VS Code / Copilot", "Windsurf", "OpenClaw", "Hermes"].map(name => <li key={name} className="rounded-full border border-border bg-background px-3 py-1.5 text-sm">{name}</li>)}
      </ul>
      <p className="text-sm text-muted-foreground">{t("Für Programme mit lokaler MCP-Unterstützung (stdio). Einrichtung und Teststand auf der MCP-Seite. Keine bereitgestellten Leads, kein Konto, keine Cloud-Datenbank. Der Power-Dialer für eigene Leads ist Pro.")}</p>
      <Button asChild><Link to="/mcp-server">{t("KI-Agent verbinden – Anleitung & Buttons")}<ArrowRight className="size-4" /></Link></Button>
    </div>
  </section>;
}

function Pricing() {
  const { t } = useI18n();
  return (
    <section id="pricing" className="py-32 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <div className="text-sm text-accent uppercase tracking-widest mb-3">{t("Preise")}</div>
          <h2 className="text-4xl md:text-5xl font-bold">{t("Fair. Einfach. Direkt.")}</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-8 rounded-2xl border border-border bg-card/40">
            <div className="text-sm text-muted-foreground mb-2">Free</div>
            <div className="text-5xl font-bold mb-1">0€</div>
            <div className="text-sm text-muted-foreground mb-6">{t("für immer")}</div>
            <ul className="space-y-3 text-sm mb-8">
              {[t("Leads suchen und verwalten"), t("Liste und Pipeline"), t("Offline auf Ihrem Gerät"), t("Power-Dialer mit Beispiel-Leads testen")].map(x => (
                <li key={x} className="flex gap-2"><Check className="size-4 text-accent shrink-0 mt-0.5" />{x}</li>
              ))}
            </ul>
            <Button variant="outline" className="w-full" asChild><Link to="/admin">{t("Kostenlos starten")}</Link></Button>
          </div>
          <div className="p-8 rounded-2xl border-2 border-primary/60 bg-card shadow-glow relative">
            <div className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-gradient-primary text-primary-foreground text-xs font-medium">{t("Empfohlen")}</div>
            <div className="text-sm text-accent mb-2">Pro</div>
            <div className="text-5xl font-bold mb-1">{PRO.price}€</div>
            <div className="text-sm text-muted-foreground mb-6">{t("einmalig per PayPal · kein Abo")}<br />{t("Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.")}</div>
            <ul className="space-y-3 text-sm mb-8">
              {[t("Alles aus Free"), t("Power-Dialer für Ihre eigenen Leads"), t("Wischen, Einwände und Einsprechen auf der Karte"), t("Gilt nach der Freischaltung auch offline")].map(x => (
                <li key={x} className="flex gap-2"><Check className="size-4 text-accent shrink-0 mt-0.5" />{x}</li>
              ))}
            </ul>
            <Link to="/admin" search={{ view: "dialer" }} className="block text-center w-full py-3 rounded-xl bg-gradient-primary text-primary-foreground font-medium shadow-glow hover:scale-105 transition">{t("Pro freischalten")}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Compliance() {
  const { t } = useI18n();
  const items = [
    { icon: Building2, title: t("Nur Geschäftskunden"), text: t("Die Suche liefert öffentliche Unternehmenseinträge von Google Maps. Werbeanrufe bei Verbrauchern sind in Deutschland ohne vorherige ausdrückliche Einwilligung unzulässig (§ 7 Abs. 2 Nr. 1 UWG).") },
    { icon: Scale, title: t("Mutmaßliche Einwilligung prüfen"), text: t("Auch bei Unternehmen setzt ein Werbeanruf in Deutschland zumindest eine mutmaßliche Einwilligung voraus (§ 7 Abs. 2 Nr. 1 UWG). Sie liegt vor, wenn konkrete Umstände ein sachliches Interesse des Betriebs an Ihrem Angebot erwarten lassen; ein Google-Eintrag allein genügt dafür nicht.") },
    { icon: PhoneOff, title: t("Absagen bleiben Absagen"), text: t("Markieren Sie einen Kontakt als „Absage“, legt der Power-Dialer ihn nicht mehr vor. Der Vermerk bleibt in Ihrer Liste sichtbar, damit Sie ihn nicht versehentlich erneut anrufen.") },
    { icon: MessageCircleQuestion, title: t("Offen sagen, woher die Nummer stammt"), text: t("Fragt ein Angerufener nach der Quelle, enthält der Gesprächsleitfaden eine ehrliche Antwort für gesuchte Leads: aus dem öffentlichen Unternehmenseintrag bei Google Maps.") },
  ];
  return <section id="compliance" className="px-6 py-24">
    <div className="max-w-6xl mx-auto">
      <div className="max-w-3xl mb-10">
        <div className="flex items-center gap-2 text-accent text-sm mb-4"><Scale className="size-5" />{t("Verantwortungsvolle Akquise")}</div>
        <h2 className="text-3xl md:text-5xl font-bold mb-5">{t("Fair anrufen. Sauber dokumentieren.")}</h2>
        <p className="text-lg text-muted-foreground">{t("LocalLift ist für den Kontakt zu Unternehmen gebaut, nicht für Anrufe bei Privatpersonen. Die folgenden Punkte beziehen sich auf Deutschland; in anderen Ländern gelten eigene Regeln.")}</p>
      </div>
      <div className="grid md:grid-cols-2 gap-5">
        {items.map((item) => <article key={item.title} className="rounded-2xl border border-border bg-card/40 p-6">
          <item.icon className="size-7 text-accent mb-4" />
          <h3 className="font-semibold text-lg mb-3">{item.title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{item.text}</p>
        </article>)}
      </div>
      <p className="mt-6 text-sm text-muted-foreground">{t("Für die Zulässigkeit jedes Anrufs ist das anrufende Unternehmen verantwortlich.")} <Link to="/impressum" className="underline underline-offset-4">{t("Impressum")}</Link></p>
    </div>
  </section>;
}

function Operator() {
  const { t } = useI18n();
  return <section id="operator" className="px-6 pb-8">
    <div className="max-w-5xl mx-auto rounded-2xl border border-border bg-card/40 p-8 grid md:grid-cols-[minmax(0,1fr)_auto] gap-8 items-start">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-accent text-sm mb-4"><ShieldCheck className="size-5" />{t("Betreiber")}</div>
        <h2 className="text-2xl md:text-3xl font-bold mb-4">{t("Wer hinter LocalLift steht")}</h2>
        <p className="text-muted-foreground leading-relaxed">{t("LocalLift wird von Björn Böttjer in Albbruck (Baden-Württemberg, Deutschland) betrieben: ein Kleinunternehmer mit Namen und Anschrift, keine anonyme Plattform.")}</p>
      </div>
      <div className="text-sm space-y-3">
        <address className="not-italic text-muted-foreground"><span className="font-medium text-foreground">Björn Böttjer</span><br />Alte Landstr. 7<br />79774 Albbruck<br />{t("Deutschland")}</address>
        <a href="mailto:info@mrermin.de" className="inline-flex items-center gap-2 text-primary underline underline-offset-4"><Mail className="size-4" />info@mrermin.de</a>
        <p className="text-muted-foreground"><Link to="/impressum" className="underline underline-offset-4">{t("Impressum")}</Link> · <Link to="/datenschutz" className="underline underline-offset-4">{t("Datenschutzerklärung")}</Link></p>
      </div>
    </div>
  </section>;
}

function CTA() {
  const { t } = useI18n();
  return (
    <section className="py-32 px-6">
      <div className="max-w-4xl mx-auto text-center relative p-16 rounded-3xl border border-border bg-card/60 backdrop-blur overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-50" />
        <div className="relative">
          <div className="flex justify-center gap-1 mb-6">
            {[1,2,3,4,5].map(i => <Star key={i} className="size-5 fill-accent text-accent" />)}
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-5">{t("Bereit, dein Stadtviertel")}<br />{t("online zu bringen?")}</h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
            {t("Starte den ersten automatischen Scan und sieh in 60 Sekunden die ersten generierten Seiten.")}</p>
          <Button asChild><Link to="/admin">
            {t("Demo starten")}<ArrowRight className="size-4" />
          </Link></Button>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const { t } = useI18n();
  return (
    <footer className="py-12 px-6 border-t border-border">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="size-6 rounded-md bg-gradient-primary grid place-items-center">
            <MapPin className="size-3 text-primary-foreground" />
          </span>
          <span className="font-display font-bold text-foreground">LocalLift</span>
          <span>© 2026</span>
          <span>· {t("Betrieben von Björn Böttjer, Albbruck (Deutschland)")}</span>
        </div>
        <div className="flex gap-6">
          <Link to="/mcp-server" className="hover:text-foreground transition">{t("KI-Agenten (MCP)")}</Link>
          <Link to="/impressum" className="hover:text-foreground transition">{t("Impressum")}</Link>
          <Link to="/datenschutz" className="hover:text-foreground transition">{t("Datenschutz")}</Link>
        </div>
      </div>
    </footer>
  );
}
