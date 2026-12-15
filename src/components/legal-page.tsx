import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { LanguageSwitch } from "@/components/language-switch";
import { useI18n } from "@/lib/i18n";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  const { t } = useI18n();
  return <div className="min-h-screen bg-background text-foreground">
    <header className="border-b border-border px-5 py-4">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium"><ArrowLeft className="size-4 shrink-0" />{t("Zur Startseite")}</Link>
        <LanguageSwitch />
      </div>
    </header>
    <main className="mx-auto max-w-4xl px-5 py-12 sm:py-16">
      <div className="mb-5 flex items-center gap-2 text-sm text-primary"><ShieldCheck className="size-4" />{t("Rechtliche Informationen")}</div>
      <h1 className="font-display text-3xl font-bold sm:text-5xl">{title}</h1>
      <p className="mt-4 text-sm text-muted-foreground">{t("Stand: 15. Dezember 2026")}</p>
      <aside className="my-8 rounded-xl border border-border bg-secondary p-5" aria-label={t("Entwurf · nicht freigegeben")}>
        <h2 className="font-semibold">{t("Entwurf · nicht freigegeben")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("Diese Seiten sind ein Entwurf zur rechtlichen Prüfung. Anbietervereinbarungen, Rechtsgrundlagen, Löschfristen und gegebenenfalls weitere Pflichtangaben müssen vor dem Launch geprüft und ergänzt werden.")}</p>
      </aside>
      <div className="space-y-10 text-base leading-relaxed text-muted-foreground">{children}</div>
    </main>
    <footer className="border-t border-border px-5 py-6">
      <nav aria-label={t("Rechtliche Informationen")} className="mx-auto flex max-w-4xl flex-wrap gap-6 text-sm">
        <Link to="/">LocalLift</Link><Link to="/impressum">{t("Impressum")}</Link><Link to="/datenschutz">{t("Datenschutz")}</Link>
      </nav>
    </footer>
  </div>;
}
