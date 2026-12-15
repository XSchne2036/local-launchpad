import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { getSafeLocalStorage } from "./safe-local-storage";
import translations from "./translations.json";

export type Locale = "en" | "de";
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_KEY = "ll-language";
export function resolveLocale(saved: string | null): Locale {
  return saved === "de" ? "de" : DEFAULT_LOCALE;
}
const entries = Object.entries(translations);
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function matchTemplate(template: string, text: string) {
  const parts = template.split(/(\{\d+\})/);
  const indices: number[] = [];
  const pattern = parts.map((part) => {
    if (/^\{\d+\}$/.test(part)) { indices.push(Number(part.slice(1, -1))); return "([\\s\\S]*?)"; }
    return escape(part);
  }).join("");
  const match = new RegExp(`^${pattern}$`).exec(text);
  if (!match) return null;
  const values: string[] = [];
  indices.forEach((index, i) => { values[index] = match[i + 1] ?? ""; });
  return values;
}
export function translate(locale: Locale, text: string, values?: readonly unknown[]): string {
  const entry = entries.find(([de, en]) => de === text || en === text);
  if (entry) {
    const template = locale === "de" ? entry[0] : entry[1];
    return template.replace(/\{(\d+)\}/g, (token, index: string) => values ? String(values[Number(index)] ?? "") : token);
  }
  for (const [de, en] of entries) {
    if (!de.includes("{0}")) continue;
    const found = matchTemplate(de, text) ?? matchTemplate(en, text);
    if (found) return translate(locale, de, found.map((v) => translate(locale, v)));
  }
  return text;
}
export const t = (text: string, values?: readonly unknown[]) => translate(DEFAULT_LOCALE, text, values);
export const LanguageContext = createContext({ locale: DEFAULT_LOCALE as Locale, setLocale: (_locale: Locale) => {}, t });
export const useI18n = () => useContext(LanguageContext);
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, updateLocale] = useState<Locale>(DEFAULT_LOCALE);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLoading = useRouterState({ select: (s) => s.isLoading });
  useEffect(() => { updateLocale(resolveLocale(getSafeLocalStorage().getItem(LOCALE_KEY))); }, []);
  useEffect(() => {
    document.documentElement.lang = locale;
    const legalTitle = pathname === "/impressum" ? "Impressum" : pathname === "/datenschutz" ? "Datenschutzerklärung" : null;
    const title = legalTitle ? `${translate(locale, legalTitle)} — LocalLift` : pathname === "/admin" ? "Akquise-Cockpit — LocalLift" : "LocalLift — Privacy-First CRM für Ihre Akquise";
    const description = pathname === "/impressum" ? "Informationen zu Betreiber und Kontakt von LocalLift." : pathname === "/datenschutz" ? "Informationen zu lokalen Daten, Hosting und externen Diensten von LocalLift." : pathname === "/admin" ? "Cockpit für Callcenter-Akquise: Leads ohne Website anrufen, per WhatsApp anschreiben und Webseiten bauen." : "Offline-First CRM mit lokal gespeicherten Leads, Power-Dialer und Gesprächsnotizen. Ihre Kundendaten bleiben unter Ihrer Kontrolle.";
    document.title = translate(locale, title);
    for (const [selector, value] of [["meta[name='description']", description], ["meta[property='og:title']", title], ["meta[property='og:description']", description], ["meta[name='twitter:title']", title], ["meta[name='twitter:description']", description]]) {
      if (selector && value) document.querySelector(selector)?.setAttribute("content", translate(locale, value));
    }
  }, [locale, pathname, isLoading]);
  const setLocale = (next: Locale) => { updateLocale(next); getSafeLocalStorage().setItem(LOCALE_KEY, next); };
  return <LanguageContext.Provider value={{ locale, setLocale, t: (text, values) => translate(locale, text, values) }}>{children}</LanguageContext.Provider>;
}
