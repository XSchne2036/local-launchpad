import { memo, type ReactNode } from "react";
import { MapPin, Phone, MessageCircle, Globe, Star, Mail, Contact, Map as MapIcon, Pencil, Trash2, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CockpitErrorBoundary } from "@/components/cockpit-error-boundary";
import { useI18n } from "@/lib/i18n";
import { STATUSES, type CallState } from "@/lib/local-workspace";
import { hasNoWebsite } from "@/lib/lead-filters";
import type { Snooze, Urgency } from "@/lib/call-queue";
import { COUNTRIES, displayPhone, telUrl, whatsappAppUrl, findCountry } from "@/lib/phone";
import { mrerminBuildUrl, mailtoUrl, type Lead } from "@/lib/builders";

const STATUS_LABEL = new Map<string, string>(STATUSES.map((s) => [s.id, s.label]));

export type LeadRowProps = {
  lead: Lead;
  call: CallState | undefined;
  isDemo: boolean;
  isActive: boolean;
  isEditing: boolean;
  urgency: Urgency | null;
  mrRef: string | undefined;
  formatTime: (iso: string) => string;
  onSelect: (id: string) => void;
  onCall: (id: string) => void;
  onUpdate: (id: string, patch: Partial<CallState>, deferred?: boolean) => void;
  onSnooze: (id: string, option: Snooze | "done") => void;
  onToggleEdit: (lead: Lead) => void;
  onSaveEdit: (form: HTMLFormElement) => void;
  onCancelEdit: () => void;
  onDelete: (lead: Lead) => void;
  onDownloadVcard: (lead: Lead) => void;
  renderWebsiteFields: (lead: Lead) => ReactNode;
  renderSnoozeButtons: (onSnooze: (o: Snooze | "done") => void) => ReactNode;
  activeDetail: ReactNode;
};

export const LeadRow = memo(function LeadRow({
  lead: l, call, isDemo, isActive, isEditing, urgency, mrRef, formatTime,
  onSelect, onCall, onUpdate, onSnooze, onToggleEdit, onSaveEdit, onCancelEdit, onDelete, onDownloadVcard,
  renderWebsiteFields, renderSnoozeButtons, activeDetail,
}: LeadRowProps) {
  const { t, locale } = useI18n();
  const st = call?.status ?? "new";
  const wa = whatsappAppUrl(l.phone, l.region);
  const tel = telUrl(l.phone, l.region);
  const calls = call?.callLog ?? [];
  const lastCall = calls.at(-1);
  return (
    <li id={`lead-${l.id}`} data-testid={`lead-${l.id}`}
      className={`scroll-mt-20 rounded-xl border p-4 transition cursor-pointer ${urgency?.level === "due" ? "border-red-500 border-2 bg-red-500/15" : urgency ? "border-amber-400 border-2 bg-amber-400/15" : isActive ? "border-primary bg-primary/5" : "border-border bg-card/40 hover:bg-card"} ${isActive && urgency ? "ring-3 ring-primary" : ""}`}
      onClick={() => onSelect(l.id)}>
      <CockpitErrorBoundary>
        {urgency && <div data-testid={`due-${l.id}`} className={`mb-2 rounded-md px-2 py-1 text-xs font-bold uppercase tracking-wide ${urgency.level === "due" ? "bg-red-600 text-white animate-pulse" : "bg-amber-300 text-amber-950"}`}>
          {urgency.minutes <= 0 ? t("🔥 Sales Call – Rückruf jetzt fällig · {0}", [formatTime(call?.callbackAt ?? "")]) : t("⏰ Sales Call – Rückruf in {0} Min · {1}", [urgency.minutes, formatTime(call?.callbackAt ?? "")])}
          {(call?.customerResponse || call?.note) ? <span className="block normal-case font-semibold tracking-normal truncate">{call?.customerResponse || call?.note}</span> : null}
          {urgency.minutes <= 10 && <div className="mt-1 normal-case tracking-normal">{renderSnoozeButtons((o) => onSnooze(l.id, o))}</div>}
        </div>}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-start">
          <div className="min-w-0">
            <div className="font-semibold truncate">{findCountry(l.region)?.flag} {l.name}</div>
            <div className="text-xs text-muted-foreground truncate"><MapPin className="inline size-3" /> {isDemo ? t(l.category) : l.category} · {l.address}</div>
            <div className="text-xs text-muted-foreground mt-1">{hasNoWebsite(l) ? t("Keine Website bei Google hinterlegt / bestätigt") : l.website ? t("Website vorhanden") : t("Website-Status unbekannt")}</div>
            {l.rating ? <div className="text-xs mt-1"><Star className="inline size-3 text-primary" /> {l.rating} ({l.rating_count})</div> : null}
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0 text-right">
            <span className="text-xs rounded-full border border-border px-2 py-1">{t(STATUS_LABEL.get(st) ?? "")}</span>
            {calls.length > 0 && <span data-testid={`calls-${l.id}`} className="text-xs text-muted-foreground"><Phone className="inline size-3" /> {t("{0}× angerufen", [calls.length])}{lastCall ? ` · ${formatTime(lastCall)}` : ""}</span>}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-sm" onClick={(e) => e.stopPropagation()}>
          {tel ? <a href={tel} onClick={() => onCall(l.id)} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 hover:bg-secondary"><Phone className="size-4" /> {displayPhone(l.phone, l.region)}</a> : <span className="text-muted-foreground text-xs">{t("Keine Nummer")}</span>}
          {wa && <a href={wa} onClick={() => onCall(l.id)} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 hover:bg-secondary"><MessageCircle className="size-4" /> WhatsApp</a>}
          <Button asChild size="sm"><a href={mrerminBuildUrl(l, locale, mrRef)} target="_blank" rel="noopener noreferrer"><Globe className="size-4" /> Build with MrErmin</a></Button>
          {l.email && <a href={mailtoUrl(l, locale)} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 hover:bg-secondary"><Mail className="size-4" /> {t("E-Mail")}</a>}
          <Button variant="outline" type="button" onClick={() => onDownloadVcard(l)} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 hover:bg-secondary"><Contact className="size-4" /> {t("Kontakt speichern")}</Button>
          {l.google_maps_uri && <a href={l.google_maps_uri} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 hover:bg-secondary"><MapIcon className="size-4" /> Maps</a>}
          <Button variant="outline" size="sm" onClick={() => onToggleEdit(l)}><Pencil /> {t("Ändern")}</Button>
          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => onDelete(l)}><Trash2 /> {t("Löschen")}</Button>
        </div>
        {isEditing && <form onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); onSaveEdit(e.currentTarget); }} className="mt-4 border-t border-border pt-4 space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            {([["name", t("Firmenname")], ["category", t("Branche")], ["city", t("Stadt")], ["address", t("Adresse")], ["phone", t("Telefon")], ["email", t("E-Mail-Adresse")]] as const).map(([key, label]) => <label key={key} className="min-w-0 text-xs text-muted-foreground space-y-1 block">{label}<input name={key} defaultValue={l[key] ?? ""} required={key === "name"} type={key === "email" ? "email" : "text"} className="block w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground" /></label>)}
            <label className="text-xs text-muted-foreground space-y-1">{t("Land")}<select name="region" defaultValue={l.region} className="block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground">{COUNTRIES.map((c) => <option key={c.code} value={c.code}>{t(c.name)} (+{c.dial})</option>)}</select></label>
          </div>
          {renderWebsiteFields(l)}
          <div className="flex gap-2"><Button type="submit" size="sm">{t("Änderungen speichern")}</Button><Button type="button" size="sm" variant="ghost" onClick={onCancelEdit}>{t("Abbrechen")}</Button></div>
        </form>}
        <div className="mt-4 grid sm:grid-cols-[minmax(0,1fr)_minmax(0,220px)] gap-3 border-t border-border pt-3" onClick={(e) => e.stopPropagation()}>
          <label className="block min-w-0 text-xs text-muted-foreground space-y-1">{t("Kundenantwort")}<textarea aria-label={t("Kundenantwort für {0}", [l.name])} value={call?.customerResponse ?? ""} onChange={(e) => onUpdate(l.id, { customerResponse: e.target.value }, true)} className="block w-full min-h-20 rounded-md border border-border bg-background p-2 text-sm text-foreground" /></label>
          <label className="block min-w-0 text-xs text-muted-foreground space-y-1"><span className="flex items-center gap-1"><CalendarClock className="size-3" /> {t("Rückruftermin")}</span><input aria-label={t("Rückruftermin für {0}", [l.name])} type="datetime-local" value={call?.callbackAt ?? ""} onChange={(e) => onUpdate(l.id, { callbackAt: e.target.value })} className="block w-full min-w-0 rounded-md border border-border bg-background px-2 py-2 text-sm text-foreground" /></label>
        </div>
        {activeDetail}
      </CockpitErrorBoundary>
    </li>
  );
});