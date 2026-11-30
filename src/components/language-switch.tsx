import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
export function LanguageSwitch() {
  const { locale, setLocale } = useI18n();
  return <div className="flex shrink-0 items-center gap-1" role="group" aria-label="Language / Sprache">
    <Languages className="size-4 text-muted-foreground" aria-hidden="true" />
    {(["en", "de"] as const).map((language) => <Button key={language} size="sm" variant={locale === language ? "secondary" : "ghost"} aria-pressed={locale === language} aria-label={language === "en" ? "English" : "Deutsch"} onClick={() => setLocale(language)} className="px-2">{language.toUpperCase()}</Button>)}
  </div>;
}
