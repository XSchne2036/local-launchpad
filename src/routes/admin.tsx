import logo from "@/assets/mrermin_logo.png.asset.json";
import { t, useI18n } from "@/lib/i18n";
import { LanguageSwitch } from "@/components/language-switch";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { MapPin, Phone, MessageCircle, Globe, Star, Search, ArrowLeft, Copy, Mail, Contact, Map as MapIcon, Radar, RefreshCw, Download, Plus, X, Pencil, Trash2, CalendarClock, Sparkles, Settings2, Video, ExternalLink, Menu, Heart, PhoneOff, SkipForward, ChevronUp, Lock, Share2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { SwipeCard, type SwipeCardHandle } from "@/components/swipe-card";
import { SWIPE_OUTCOME, type SwipeDir } from "@/lib/swipe";
import { Button } from "@/components/ui/button";
import { STATUSES, loadWorkspace, saveWorkspace, updateCall, recordCall, callsOnDay, queueSearch, mergeSearchResults, importWorkspaceFile, editLead, deleteLead, removeLeads, addSampleLeads, type CallState, type Workspace, type SearchJob } from "@/lib/local-workspace";
import { runPlacesSearch } from "@/lib/search.functions";
import { syncWorkspaceFile } from "@/lib/workspace.functions";
import { useSearchCooldown } from "@/lib/use-search-cooldown";
import { getSafeLocalStorage } from "@/lib/safe-local-storage";
import { loadAutodial, saveAutodial } from "@/lib/autodial";
import { buildLeadSearchEntry, hasCallLink, hasNoWebsite, hasWhatsApp, matchesLeadFilter, matchesSearchEntry, parseLeadQuery, type LeadFilter, type LeadSearchEntry } from "@/lib/lead-filters";
import { loadLicense, proLeads, type License } from "@/lib/license";
import { ProPanel } from "@/components/pro-panel";
import { ProLicense } from "@/components/pro-license";
import { callbackUrgency, orderQueue, snoozeCallback, sortByCallback, type Snooze, type Urgency } from "@/lib/call-queue";
import { dialerQueue, nextDialerLead } from "@/lib/dialer";
import { leadsCsv } from "@/lib/export-csv";
import { CockpitErrorBoundary } from "@/components/cockpit-error-boundary";
import { VoiceDebrief } from "@/components/voice-debrief";
import { applyDebrief } from "@/lib/debrief";
import { dailyReport, dailyReportText } from "@/lib/daily-report";
import { HandoverPanel } from "@/components/handover-panel";
import { MrErminPanel } from "@/components/mrermin-panel";
import { useMrErminRef } from "@/lib/use-mrermin-ref";
import { isHandover, openHandover } from "@/lib/handover";
import { MIN_PASSPHRASE, decryptBackup, encryptBackup, isEncryptedBackup } from "@/lib/secure-backup";
import { COUNTRIES, displayPhone, telUrl, whatsappAppUrl, phoneKind, findCountry } from "@/lib/phone";
import { generatePitch } from "@/lib/pitch.functions";
import { loadMeetUrl, saveMeetUrl, safeHttpUrl, walkthroughText, loadLeadMeeting, createLeadMeeting, meetingInvitation } from "@/lib/walkthrough";
import { loadCampaign, saveCampaign, pitchPrompt, type Campaign } from "@/lib/pitch";
import { sendEmail } from "@/lib/smtp.functions";
import { loadSmtp, saveSmtp, defaultPort, EMPTY_SMTP, type SmtpSettings } from "@/lib/smtp";
import { mrerminBuildUrl, mailtoUrl, mailDraft, vcardText, type Lead } from "@/lib/builders";
import { LeadRow } from "@/components/lead-row";

export const Route = createFileRoute("/admin")({
  validateSearch: (search: Record<string, unknown>): { filter?: string; country?: string; q?: string; view?: string } => ({
    ...(typeof search["filter"] === "string" ? { filter: search["filter"] } : {}),
    ...(typeof search["country"] === "string" ? { country: search["country"] } : {}),
    ...(typeof search["view"] === "string" ? { view: search["view"] } : {}),
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
  }),
  component: CallCenter,
  head: () => ({
    meta: [
      { title: t("Akquise-Cockpit — LocalLift") },
      { name: "description", content: t("Cockpit für Callcenter-Akquise: Leads ohne Website anrufen, per WhatsApp anschreiben und Webseiten bauen.") },
      { property: "og:title", content: t("Akquise-Cockpit — LocalLift") },
      { property: "og:description", content: t("Cockpit für Callcenter-Akquise: Leads ohne Website anrufen, per WhatsApp anschreiben und Webseiten bauen.") },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
});

const DEMO: Lead[] = [
  { id: "d1", name: "Salon Haarmonie", category: "Friseur", city: "Berlin", address: "Kastanienallee 12, 10435 Berlin, Deutschland", phone: "030 4412345", email: "info@salon-haarmonie.example", google_maps_uri: "https://maps.google.com/?q=Kastanienallee+12+Berlin", rating: 4.8, rating_count: 132, region: "DE" },
  { id: "d2", name: "Kfz-Meister Huber", category: "Autowerkstatt", city: "Wien", address: "Favoritenstraße 88, 1100 Wien, Österreich", phone: "0664 1234567", rating: 4.6, rating_count: 57, region: "AT" },
  { id: "d3", name: "Warung Bu Made", category: "Restaurant", city: "Denpasar", address: "Jl. Teuku Umar No. 5, Bali, Indonesia", phone: "0812-3456-7890", rating: 4.7, rating_count: 410, region: "ID" },
  { id: "d4", name: "Cebu Smile Dental", category: "Zahnarzt", city: "Cebu City", address: "Osmeña Blvd, Cebu City, Philippines", phone: "0917 123 4567", rating: 4.9, rating_count: 88, region: "PH" },
  { id: "d5", name: "Joe's Plumbing", category: "Handwerker", city: "Austin", address: "512 Congress Ave, Austin, TX, USA", phone: "(512) 555-0142", email: "hello@joesplumbing.example", rating: 4.5, rating_count: 64, region: "US" },
  { id: "d6", name: "Bondi Barbers", category: "Friseur", city: "Sydney", address: "Hall St 40, Bondi Beach NSW, Australia", phone: "02 9130 1234", rating: 4.7, rating_count: 210, region: "AU" },
];
const DEMO_ID_LIST = DEMO.map((d) => d.id);
const DEMO_IDS = new Set(DEMO_ID_LIST);
const LIST_PAGE_SIZE = 50;
const PIPELINE_PAGE_SIZE = 25;

const OBJECTIONS: { q: string; a: string }[] = [
  { q: "Brauchen wir nicht", a: "Verstehe ich. Die meisten Kunden suchen heute zuerst online – ohne Website landen sie beim Mitbewerber. Die Vorschau ist schon fertig und kostet Sie nichts." },
  { q: "Kein Budget", a: "Die Seite ist komplett kostenlos. Nur wer das kleine Banner entfernen möchte, zahlt einmalig 5 €." },
  { q: "Keine Zeit", a: "Genau deshalb haben wir sie schon gebaut. Sie müssen sie nur ansehen – ich schicke Ihnen den Link per WhatsApp, dauert 10 Sekunden." },
  { q: "Genug Aufträge", a: "Super! Dann hilft die Seite, Anfragen zu sortieren – mit Öffnungszeiten und Kontaktformular rufen weniger Leute mit Standardfragen an." },
];
/** Always offered, also beside an AI pitch: an honest answer about the data source and the opt-out. */
const SOURCE_OBJECTION = { q: "Woher haben Sie meine Nummer?", a: "Aus Ihrem öffentlichen Unternehmenseintrag bei Google Maps. Wenn Sie keine weiteren Anrufe wünschen, vermerke ich das sofort und rufe Sie nicht mehr an." };

function CallCenter() {
  const { t, locale } = useI18n();
  const searchPlaces = useServerFn(runPlacesSearch);
  const syncFile = useServerFn(syncWorkspaceFile);
  const cooldown = useSearchCooldown();
  const searchPending = useRef(false);
  const importInput = useRef<HTMLInputElement>(null);
  const initial: Workspace = { version: 1, leads: DEMO, calls: {}, dirty: [], searches: [] };
  const [workspace, setWorkspace] = useState<Workspace>(initial);
  const workspaceRef = useRef(workspace);
  const [storageWarning, setStorageWarning] = useState(false);
  const [pro, setPro] = useState(false);
  const [license, setLicense] = useState<License | null>(null);
  const [proOpen, setProOpen] = useState(false);
  const mrRef = useMrErminRef();
  const [online, setOnline] = useState(true);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const view = search.view === "dialer" || search.view === "pipeline" ? search.view : "list";
  const setView = (value: string) => void navigate({ search: (prev) => ({ ...prev, view: value === "list" ? undefined : value }), replace: true });
  const [completed, setCompleted] = useState<string[]>([]);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [callbackDraft, setCallbackDraft] = useState("");
  const [runnerMessage, setRunnerMessage] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const country = search.country ?? "all";
  const q = search.q ?? "";
  const statusFilter: LeadFilter = ["all", "callbacks", "phone", "whatsapp", "no_website", ...STATUSES.map((s) => s.id)].includes(search.filter ?? "") ? search.filter as LeadFilter : "all";
  const setCountry = (value: string) => void navigate({ search: (prev) => ({ ...prev, country: value === "all" ? undefined : value }), replace: true });
  const setQ = (value: string) => void navigate({ search: (prev) => ({ ...prev, q: value || undefined }), replace: true });
  const setStatusFilter = (value: LeadFilter) => void navigate({ search: (prev) => ({ ...prev, filter: value === "all" ? undefined : value }), replace: true });
  const [searchDraft, setSearchDraft] = useState(q);
  const deferredQ = useDeferredValue(searchDraft);
  useEffect(() => { setSearchDraft(q); }, [q]);
  useEffect(() => {
    if (searchDraft === q) return;
    const id = setTimeout(() => setQ(searchDraft), 400);
    return () => clearTimeout(id);
  }, [searchDraft, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const [searchFocus, setSearchFocus] = useState<string | null>(null);
  const [activeId, setActiveId] = useState(DEMO[0]?.id ?? "");
  const [restored, setRestored] = useState(false);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(id); }, []);
  const leads = workspace.leads;
  const state = workspace.calls;

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSave = useRef(false);
  const flushSave = useCallback(() => {
    if (saveTimer.current) { clearTimeout(saveTimer.current); saveTimer.current = null; }
    if (!pendingSave.current) return true;
    pendingSave.current = false;
    const storage = getSafeLocalStorage();
    const saved = saveWorkspace(storage, workspaceRef.current);
    const persistent = saved && storage.isPersistent();
    setStorageWarning(!persistent);
    return persistent;
  }, []);
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === "hidden") flushSave(); };
    window.addEventListener("pagehide", flushSave);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pagehide", flushSave);
      document.removeEventListener("visibilitychange", onHide);
      flushSave();
    };
  }, [flushSave]);
  const persist = useCallback((next: Workspace) => {
    if (saveTimer.current) { clearTimeout(saveTimer.current); saveTimer.current = null; }
    pendingSave.current = false;
    workspaceRef.current = next;
    setWorkspace(next);
    const storage = getSafeLocalStorage();
    const saved = saveWorkspace(storage, next);
    const persistent = saved && storage.isPersistent();
    setStorageWarning(!persistent);
    return persistent;
  }, []);
  const persistDeferred = useCallback((next: Workspace) => {
    workspaceRef.current = next;
    setWorkspace(next);
    pendingSave.current = true;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { flushSave(); }, 300);
  }, [flushSave]);
  useEffect(() => {
    const storage = getSafeLocalStorage();
    const loaded = loadWorkspace(storage, DEMO);
    setStorageWarning(!storage.isPersistent());
    const savedLicense = loadLicense(storage);
    setPro(!!savedLicense); setLicense(savedLicense);
    workspaceRef.current = loaded;
    setWorkspace(loaded);
    try {
      const session = JSON.parse(storage.getItem("ll-dialer-session-v1") ?? "{}") as { completed?: unknown; skipped?: unknown };
      if (Array.isArray(session.completed)) setCompleted(session.completed.filter((id): id is string => typeof id === "string"));
      if (Array.isArray(session.skipped)) setSkipped(session.skipped.filter((id): id is string => typeof id === "string"));
    } catch { /* old or malformed session */ }
    const lastActive = storage.getItem("ll-active-lead-v1");
    if (lastActive && loaded.leads.some((l) => l.id === lastActive)) { setActiveId(lastActive); setSearchFocus(lastActive); }
    const lastSearch = storage.getItem("ll-search-input-v1");
    if (lastSearch) { try { const v = JSON.parse(lastSearch) as { sq?: unknown; region?: unknown }; if (typeof v.sq === "string") setSq(v.sq); if (typeof v.region === "string") setSRegion(v.region); } catch { /* ignore */ } }
    setRestored(true);
    const connection = () => setOnline(navigator.onLine);
    connection();
    window.addEventListener("online", connection);
    window.addEventListener("offline", connection);
    return () => {
      window.removeEventListener("online", connection);
      window.removeEventListener("offline", connection);
    };
  }, []);

  const update = useCallback((id: string, patch: Partial<CallState>, deferred = false) => {
    const next = updateCall(workspaceRef.current, id, patch);
    if (deferred) persistDeferred(next); else persist(next);
  }, [persist, persistDeferred]);

  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [sq, setSq] = useState("");
  const [sRegion, setSRegion] = useState("DE");
  const [pages, setPages] = useState(2);
  const [noWeb, setNoWeb] = useState(true);
  const [onlyPhone, setOnlyPhone] = useState(false);
  useEffect(() => { if (restored && activeId) getSafeLocalStorage().setItem("ll-active-lead-v1", activeId); }, [restored, activeId]);
  useEffect(() => { if (restored) getSafeLocalStorage().setItem("ll-search-input-v1", JSON.stringify({ sq, region: sRegion })); }, [restored, sq, sRegion]);

  const [manual, setManual] = useState(false);
  const [guideHidden, setGuideHidden] = useState(true);
  useEffect(() => { setGuideHidden(getSafeLocalStorage().getItem("ll-onboarding-v1") === "done"); if (window.location.hash.startsWith("#pair=")) setMenuOpen(true); }, []);
  const hideGuide = () => { getSafeLocalStorage().setItem("ll-onboarding-v1", "done"); setGuideHidden(true); };
  const removeSamples = () => {
    if (!confirm(t("Alle Beispiel-Leads samt Testnotizen entfernen? Eigene Leads bleiben erhalten."))) return;
    persist(removeLeads(workspaceRef.current, DEMO.map((d) => d.id)));
    saveSession([], []); setActiveId("");
    const done = { text: "Beispiel-Leads entfernt.", ok: true }; setMsg(done); setMenuMsg(done);
  };
  const loadSamples = () => {
    persist(addSampleLeads(workspaceRef.current, DEMO));
    const done = { text: "Beispiel-Leads geladen. Die Nummern sind erfunden – bitte nicht anrufen.", ok: true }; setMsg(done); setMenuMsg(done);
  };
  const searchInput = useRef<HTMLInputElement>(null);
  const goSearch = async () => { await navigate({ search: (prev) => ({ ...prev, view: undefined }), replace: true }); searchInput.current?.focus(); };
  const [editing, setEditing] = useState<Lead | null>(null);

  const editingRef = useRef(editing);
  editingRef.current = editing;
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;

  const remove = useCallback((lead: Lead) => {
    if (!confirm(t("„{0}“ aus der lokalen Liste löschen? Kundenantwort, Rückruftermin und Notizen werden ebenfalls entfernt.", [lead.name]))) return;
    persist(deleteLead(workspaceRef.current, lead.id));
    if (activeIdRef.current === lead.id) setActiveId("");
    if (editingRef.current?.id === lead.id) setEditing(null);
    setMsg({ text: t("{0} aus der lokalen Liste gelöscht.", [lead.name]), ok: true });
  }, [persist, t]);

  const saveEdit = useCallback((form: HTMLFormElement) => {
    const current = editingRef.current;
    if (!current) return;
    const fields = new FormData(form);
    const lead: Lead = { ...current,
      name: String(fields.get("name") ?? "").trim(), category: String(fields.get("category") ?? "").trim(),
      city: String(fields.get("city") ?? "").trim(), address: String(fields.get("address") ?? "").trim(),
      phone: String(fields.get("phone") ?? "").trim() || null, email: String(fields.get("email") ?? "").trim() || null,
      region: String(fields.get("region") ?? current.region),
      ...websiteFields(fields),
    };
    if (!lead.name) return;
    persist(editLead(workspaceRef.current, lead));
    setEditing(null);
    setMsg({ text: t("{0} lokal geändert.", [lead.name]), ok: true });
  }, [persist, t]);
  const sync = async () => {
    setBusy(true);
    try {
      const snapshot = workspaceRef.current;
      const result = await syncFile({ data: snapshot });
      if (!result.ok) throw new Error(result.error);
      if (result.mode === "file") {
        const current = workspaceRef.current;
        const next = importWorkspaceFile(current, result.workspace);
        persist({ ...next, dirty: current.dirty.filter((id) => current.calls[id] !== snapshot.calls[id]) });
        setMsg({ text: t("{0} Leads lokal abgeglichen und in einer Datei gesichert.", [next.leads.length]), ok: true });
      } else {
        setMsg({ text: t("Daten bleiben in diesem Browser gespeichert. Sicherung für einen anderen Laptop herunterladen; keine zentrale Cloud-Datei."), ok: true });
      }
    } catch (error) {
      setMsg({ text: t("{0} Änderungen bleiben lokal gespeichert; nichts wird automatisch wiederholt.", [error instanceof Error ? t(error.message) : t("Keine Verbindung.")]), ok: false });
    } finally { setBusy(false); }
  };

  const runScraper = async (queued?: SearchJob) => {
    if (searchPending.current) return;
    const job = queued ?? { query: sq.trim(), region: sRegion, pages, noWeb, onlyPhone };
    if (!job.query) { setMsg({ text: t("Bitte Suchbegriff eingeben, z. B. „Friseur in Berlin“."), ok: false }); return; }
    if (!navigator.onLine) {
      persist(queueSearch(workspaceRef.current, job));
      setMsg({ text: t("Offline: Suchauftrag gespeichert. Keine neuen Google-Treffer abgerufen; vorhandene Leads bleiben verfügbar."), ok: false });
      return;
    }
    searchPending.current = true;
    try {
      if (!await cooldown.acquire()) return;
      persist(queueSearch(workspaceRef.current, job));
      setBusy(true); setMsg({ text: t("Suche läuft…"), ok: true });
      const result = await searchPlaces({ data: job });
      if (!result.ok) {
        if (result.code === "cooldown" || result.code === "quota") cooldown.deferUntil(result.retryAt);
        throw new Error(result.error);
      }
      const report = mergeSearchResults(workspaceRef.current, result.leads);
      const next = report.workspace;
      const added = new Set(report.addedIds);
      const persistent = persist({ ...next, leads: [...next.leads.filter((l) => added.has(l.id)), ...next.leads.filter((l) => !added.has(l.id))], searches: result.quota ? next.searches : next.searches.filter((s) => JSON.stringify(s) !== JSON.stringify(job)) });
      if (report.addedIds[0]) {
        await navigate({ search: { filter: "new" }, replace: true });
        setActiveId(report.addedIds[0]);
        setSearchFocus(report.addedIds[0]);
      }
      if (result.quota) cooldown.deferUntil(result.quota.retryAt);
      setMsg({ text: t("{0} gefunden, {1} passend: {2} neue Leads hinzugefügt, {3} bestehende aktualisiert, {4} wegen lokaler Änderungen oder Löschungen übersprungen. Insgesamt {5} Leads. {6}{7}", [result.total, result.leads.length, report.added, report.updated, report.skipped, next.leads.length, persistent ? t("In diesem Browser gespeichert.") : t("Nur vorübergehend verfügbar – bitte Sicherung herunterladen."), result.quota ? t(" Stundenlimit erreicht (10 von 10 Google-Abfragen); weitere Seiten nicht abgerufen. Suchauftrag bleibt gespeichert.") : ""]), ok: !result.quota && persistent });
    } catch (error) {
      setMsg({ text: t("{0} Suchauftrag bleibt für einen erneuten Klick gespeichert. Keine Treffer erfunden.", [error instanceof Error ? t(error.message) : t("Suche nicht ausgeführt.")]), ok: false });
    } finally { searchPending.current = false; setBusy(false); }
  };

  const addManual = (form: HTMLFormElement) => {
    const fields = new FormData(form);
    const lead: Lead = {
      id: `local-${crypto.randomUUID()}`, name: String(fields.get("name") ?? "").trim(),
      category: String(fields.get("category") ?? "").trim(), city: String(fields.get("city") ?? "").trim(),
      address: String(fields.get("address") ?? "").trim(), phone: String(fields.get("phone") ?? "").trim() || null,
      email: String(fields.get("email") ?? "").trim() || null, region: sRegion,
      ...websiteFields(fields),
    };
    if (!lead.name) return;
    persist({ ...workspaceRef.current, leads: [...workspaceRef.current.leads, lead] });
    setActiveId(lead.id); setManual(false);
    setMsg({ text: t("{0} lokal angelegt.", [lead.name]), ok: true });
  };

  const importFile = async (file: File) => {
    try {
      if (file.size > 20000000) throw new Error(t("Datei zu groß (maximal 20 MB)."));
      let parsed: unknown = JSON.parse(await file.text());
      if (isEncryptedBackup(parsed)) {
        const passphrase = prompt(t("Passwort der verschlüsselten Sicherung eingeben:"));
        if (!passphrase) return;
        parsed = await decryptBackup(parsed, passphrase);
      } else if (isHandover(parsed)) parsed = await openHandover(getSafeLocalStorage(), parsed);
      const next = importWorkspaceFile(workspaceRef.current, parsed);
      persist(next);
      setMsg({ text: t("{0} Leads nach Import verfügbar. Lokale Änderungen bleiben erhalten.", [next.leads.length]), ok: true });
    } catch (error) { const failure = { text: error instanceof Error ? error.message : t("Import nicht ausgeführt."), ok: false }; setMsg(failure); setMenuMsg(failure); }
  };
  const [menuMsg, setMenuMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const exportEncrypted = async () => {
    const passphrase = prompt(t("Passwort für die Sicherung wählen (mindestens 8 Zeichen). Ohne dieses Passwort lässt sich die Datei nicht mehr öffnen."));
    if (passphrase === null) return;
    if (passphrase.length < MIN_PASSPHRASE) { setMenuMsg({ text: "Das Passwort braucht mindestens 8 Zeichen.", ok: false }); return; }
    try {
      downloadFile(JSON.stringify(await encryptBackup(workspaceRef.current, passphrase)), "locallift-sicherung-verschluesselt.json");
      setMenuMsg({ text: "Verschlüsselte Sicherung heruntergeladen. Das Passwort auf einem anderen Weg weitergeben als die Datei.", ok: true });
    } catch { setMenuMsg({ text: "Verschlüsselung auf diesem Gerät nicht verfügbar.", ok: false }); }
  };
  const shareDay = async () => {
    const today = new Date();
    const text = dailyReportText(dailyReport(leads, state, today), new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "de-DE").format(today), t);
    try {
      if (typeof navigator.share === "function") { await navigator.share({ text }); setMenuMsg(null); return; }
      await navigator.clipboard.writeText(text);
      setMenuMsg({ text: "Tagesergebnis kopiert. Jetzt in WhatsApp oder E-Mail einfügen.", ok: true });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setMenuMsg({ text: "Teilen nicht verfügbar. Bitte den Excel-Export verwenden.", ok: false });
    }
  };

  const urgencyById = useMemo(() => {
    const map = new Map<string, Urgency>();
    for (const l of leads) {
      const u = callbackUrgency(state[l.id]?.callbackAt, state[l.id]?.status, now);
      if (u) map.set(l.id, u);
    }
    return map;
  }, [leads, state, now]);
  const urgencyOf = useCallback((l: Lead): Urgency | null => urgencyById.get(l.id) ?? null, [urgencyById]);
  const searchIndex = useMemo(() => {
    const map = new Map<string, LeadSearchEntry>();
    for (const l of leads) map.set(l.id, buildLeadSearchEntry(l, state[l.id]));
    return map;
  }, [leads, state]);
  const filtered = useMemo(() => {
    const parsed = parseLeadQuery(deferredQ);
    return leads.filter((l) =>
      (country === "all" || l.region === country)
      && matchesLeadFilter(l, state[l.id], statusFilter)
      && (!parsed || matchesSearchEntry(searchIndex.get(l.id), parsed))
    );
  }, [leads, state, country, statusFilter, deferredQ, searchIndex]);
  const visible = useMemo(() => {
    if (view !== "list") return [];
    return statusFilter === "callbacks" ? sortByCallback(filtered, (l) => state[l.id]?.callbackAt) : orderQueue(filtered, activeId, urgencyOf);
  }, [view, filtered, activeId, state, statusFilter, urgencyOf]);
  const [listLimit, setListLimit] = useState(LIST_PAGE_SIZE);
  const [pipelineLimits, setPipelineLimits] = useState<Record<string, number>>({});
  useEffect(() => { setListLimit(LIST_PAGE_SIZE); setPipelineLimits({}); }, [country, statusFilter, deferredQ]);
  const completedSet = useMemo(() => new Set(completed), [completed]);
  const dialerPool = useMemo(() => view === "dialer" ? proLeads(pro, filtered, DEMO_ID_LIST) : [], [view, pro, filtered]);
  const runnerQueue = useMemo(() => view === "dialer" ? dialerQueue(dialerPool, state, now, skipped) : [], [view, dialerPool, state, now, skipped]);
  const runnerLead = useMemo(() => {
    if (view !== "dialer") return undefined;
    const fromQueue = runnerQueue.find((l) => l.id === activeId && !completedSet.has(l.id));
    if (fromQueue) return fromQueue;
    if (activeId && !completedSet.has(activeId) && !deferredQ && country === "all" && statusFilter === "all") {
      const fromAll = dialerQueue(proLeads(pro, leads, DEMO_ID_LIST), state, now).find((l) => l.id === activeId);
      if (fromAll) return fromAll;
    }
    return runnerQueue.find((l) => !completedSet.has(l.id));
  }, [view, runnerQueue, activeId, completedSet, deferredQ, country, statusFilter, pro, leads, state, now]);
  const remainingCount = useMemo(() => runnerQueue.filter((l) => !completedSet.has(l.id)).length, [runnerQueue, completedSet]);
  useEffect(() => {
    if (view === "dialer" && runnerLead && runnerLead.id !== activeId) setActiveId(runnerLead.id);
  }, [view, runnerLead, activeId]);
  const saveSession = (done: string[], parked: string[]) => {
    setCompleted(done); setSkipped(parked);
    const storage = getSafeLocalStorage();
    storage.setItem("ll-dialer-session-v1", JSON.stringify({ completed: done, skipped: parked }));
    if (!storage.isPersistent()) setStorageWarning(true);
  };
  const [armed, setArmed] = useState(false);
  const advance = (result?: CallState["status"], callbackAt?: string) => {
    if (!runnerLead) return;
    setArmed(true);
    if (result) update(runnerLead.id, { status: result, ...(callbackAt !== undefined ? { callbackAt } : {}) });
    const done = [...completed, runnerLead.id];
    saveSession(done, skipped);
    const next = nextDialerLead(dialerQueue(dialerPool, workspaceRef.current.calls, new Date(), skipped), runnerLead.id, done);
    setActiveId(next ?? "");
    setCallbackOpen(false); setRunnerMessage("");
  };
  const startPhase = (filter: LeadFilter) => {
    saveSession([], []); setActiveId(""); setCallbackOpen(false);
    void navigate({ search: (prev) => ({ ...prev, filter: filter === "all" ? undefined : filter, view: "dialer" }), replace: true });
  };
  const snooze = useCallback((id: string, option: Snooze | "done") => update(id, { callbackAt: option === "done" ? "" : snoozeCallback(workspaceRef.current.calls[id]?.callbackAt, option, new Date()) }), [update]);
  useEffect(() => {
    if (!searchFocus || view !== "list") return;
    const idx = visible.findIndex((lead) => lead.id === searchFocus);
    if (idx === -1) return;
    if (idx >= listLimit) { setListLimit(idx + LIST_PAGE_SIZE); return; }
    const el = document.getElementById(`lead-${searchFocus}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "instant", block: "start" });
    setSearchFocus(null);
  }, [searchFocus, visible, listLimit, view]);
  const nextDue = useMemo(() => {
    let best: { l: Lead; u: Urgency } | undefined;
    for (const l of leads) {
      const u = urgencyOf(l);
      if (u && (!best || u.minutes < best.u.minutes)) best = { l, u };
    }
    return best;
  }, [leads, urgencyOf]);
  const jumpToDue = () => {
    if (!nextDue) return;
    const id = nextDue.l.id;
    const stayInDialer = view === "dialer" && (pro || DEMO_IDS.has(id));
    setSearchDraft("");
    saveSession(completed.filter((x) => x !== id), skipped.filter((x) => x !== id));
    setActiveId(id);
    setSearchFocus(stayInDialer ? null : id);
    const nextView = stayInDialer ? "dialer" : undefined;
    if (search.view !== nextView || search.country || search.filter || search.q) {
      void navigate({ search: () => (nextView ? { view: nextView } : {}), replace: true, resetScroll: false });
    }
  };

  const active = useMemo(() => leads.find((l) => l.id === activeId) ?? visible[0], [leads, activeId, visible]);
  const { counts, countryCounts, sampleCount } = useMemo(() => {
    const byCountry = new Map<string, number>();
    const byStatus: Record<string, number> = {};
    let callbacks = 0; let phone = 0; let whatsapp = 0; let noWebsite = 0; let samples = 0;
    for (const l of leads) {
      byCountry.set(l.region, (byCountry.get(l.region) ?? 0) + 1);
      if (DEMO_IDS.has(l.id)) samples++;
      const c = state[l.id];
      if (c?.callbackAt) callbacks++;
      if (hasCallLink(l)) phone++;
      if (hasWhatsApp(l)) whatsapp++;
      if (hasNoWebsite(l)) noWebsite++;
      const st = c?.status ?? "new";
      byStatus[st] = (byStatus[st] ?? 0) + 1;
    }
    const list: { id: typeof statusFilter; label: string; n: number }[] = [
      { id: "all", label: "Alle", n: leads.length },
      { id: "callbacks", label: "Termine", n: callbacks },
      { id: "phone", label: "Mit Nummer", n: phone },
      { id: "whatsapp", label: "WhatsApp", n: whatsapp },
      { id: "no_website", label: "Ohne Website", n: noWebsite },
      ...STATUSES.map((s) => ({ id: s.id, label: s.label, n: byStatus[s.id] ?? 0 })),
    ];
    return { counts: list, countryCounts: byCountry, sampleCount: samples };
  }, [leads, state]);
  const callsToday = useMemo(() => callsOnDay(state, now), [state, now]);
  const searchCountryOptions = useMemo(() =>
    COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {t(c.name)} (+{c.dial})</option>),
  [t]);
  const filterCountryOptions = useMemo(() =>
    COUNTRIES.filter((c) => countryCounts.has(c.code) || c.code === country)
      .map((c) => <option key={c.code} value={c.code}>{c.flag} {t(c.name)} ({countryCounts.get(c.code) ?? 0})</option>),
  [countryCounts, country, t]);
  const formatTime = useCallback((iso: string) => formatCallTime(iso, locale), [locale]);
  const handleRowCall = useCallback((id: string) => { setActiveId(id); persist(recordCall(workspaceRef.current, id, new Date())); }, [persist]);
  const handleToggleEdit = useCallback((lead: Lead) => setEditing((prev) => prev?.id === lead.id ? null : lead), []);
  const handleCancelEdit = useCallback(() => setEditing(null), []);
  const renderWebsiteFields = useCallback((lead: Lead) => <WebsiteFields lead={lead} />, []);
  const renderSnoozeButtons = useCallback((fn: (o: Snooze | "done") => void) => <SnoozeButtons onSnooze={fn} />, []);
  const pipelineGroups = useMemo(() => {
    if (view !== "pipeline") return null;
    const map = new Map<string, Lead[]>();
    for (const s of STATUSES) map.set(s.id, []);
    for (const l of filtered) map.get(state[l.id]?.status ?? "new")?.push(l);
    for (const [k, items] of map) map.set(k, sortByCallback(items, (l) => state[l.id]?.callbackAt));
    return map;
  }, [view, filtered, state]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/40 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 min-h-14 py-2 grid grid-cols-[minmax(0,1fr)_auto] sm:flex items-center sm:justify-between gap-x-4 gap-y-1">
          <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /><img src={logo.url} alt="Mr. Ermin" width={28} height={28} className="size-7 rounded-md bg-white object-contain" /> LocalLift</Link>
          <h1 className="hidden sm:block font-display font-bold text-lg min-w-0 break-words">{t("Akquise-Cockpit")}</h1>
          <span className="hidden sm:inline text-xs text-muted-foreground sm:ml-auto">{online ? t("Lokale Verwaltung") : t("Offline · Lokale Verwaltung")}</span>
          <Button variant="outline" size="icon" className="col-start-2 justify-self-end row-start-1" aria-label={t("Menü öffnen")} onClick={() => setMenuOpen(true)}><Menu /></Button>
        </div>
      </header>

      <main className={`max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-4 ${view === "dialer" ? "pb-6" : ""}`}>
        <nav aria-label={t("Arbeitsansicht")} className="grid grid-cols-3 gap-2 max-w-4xl">
          {([["dialer", "Power-Dialer"], ["pipeline", "Pipeline / CRM"], ["list", "Liste & Suche"]] as const).map(([id, label]) => <Button key={id} variant={view === id ? "default" : "outline"} className="h-auto min-h-12 whitespace-normal" aria-pressed={view === id} onClick={() => setView(id)}>{id === "dialer" && restored && !pro && <Lock className="size-3.5 shrink-0" />}{t(label)}</Button>)}
        </nav>
        {storageWarning && <p role="alert" className="text-sm text-destructive">{t("Lokaler Speicher nicht verfügbar. Änderungen gelten nur bis zum Schließen – bitte Sicherung herunterladen.")}</p>}
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="right" className="w-[92vw] sm:max-w-lg overflow-y-auto space-y-4">
            <SheetHeader><SheetTitle>{t("Einstellungen & Datensicherung")}</SheetTitle><SheetDescription>{online ? t("Lokale Verwaltung") : t("Offline · Lokale Verwaltung")}</SheetDescription></SheetHeader>
            <LanguageSwitch />
            {license ? <ProLicense license={license} /> : <Button variant="outline" onClick={() => { setMenuOpen(false); setView("dialer"); setProOpen(true); }}>{t("Pro freischalten")}</Button>}
        <div className="mt-3 flex flex-wrap gap-2 items-center">
          <Button variant="outline" onClick={sync} disabled={busy}><RefreshCw /> {t("Lokal abgleichen")}{workspace.dirty.length ? ` (${workspace.dirty.length})` : ""}</Button>
          <Button variant="outline" onClick={() => downloadJson(workspaceRef.current)}><Download /> {t("Sicherung herunterladen")}</Button>
          <Button variant="outline" onClick={() => void exportEncrypted()}><Lock /> {t("Verschlüsselte Sicherung")}</Button>
          <Button variant="outline" onClick={() => void shareDay()}><Share2 /> {t("Tagesergebnis teilen")}</Button>
          <Button variant="outline" onClick={() => downloadCsv(leadsCsv(leads, state, (s) => t(s)))}><Download /> {t("Excel-Export")}</Button>
          <Button variant="outline" onClick={() => importInput.current?.click()}><Download /> {t("Daten importieren")}</Button>
          <input ref={importInput} type="file" accept="application/json,.json" className="hidden" aria-label={t("Sicherung importieren")} onChange={(e) => { const file = e.target.files?.[0]; if (file) void importFile(file); e.target.value = ""; }} />
          <Button variant="outline" onClick={() => setManual(!manual)}><Plus /> {t("Lead anlegen")}</Button>
          {sampleCount > 0 ? <Button variant="outline" onClick={removeSamples}><Trash2 /> {t("Beispiel-Leads entfernen")}</Button> : <Button variant="outline" onClick={loadSamples}><Plus /> {t("Beispiel-Leads laden")}</Button>}
          <span className="text-xs text-muted-foreground">{sampleCount} {t("Beispieldaten ·")} {leads.length - sampleCount} {t("gespeicherte Leads")}</span>
        </div>
        {menuMsg && <p role={menuMsg.ok ? "status" : "alert"} className={`text-sm ${menuMsg.ok ? "text-primary" : "text-destructive"}`}>{t(menuMsg.text)}</p>}
        <p className="text-xs text-muted-foreground">{t("Die verschlüsselte Sicherung wird auf diesem Gerät mit Ihrem Passwort verschlüsselt. Das Tagesergebnis ist lesbarer Text – nur an berechtigte Personen senden.")}</p>
        {manual && <form onSubmit={(e) => { e.preventDefault(); addManual(e.currentTarget); }} className="space-y-3 border-y border-border py-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {([["name", t("Firmenname")], ["category", t("Branche")], ["city", t("Stadt")], ["address", t("Adresse")], ["phone", t("Telefon")], ["email", t("E-Mail-Adresse")]] as const).map(([key, label]) => <input key={key} name={key} aria-label={label} placeholder={label} required={key === "name"} type={key === "email" ? "email" : "text"} className="min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm" />)}
          </div>
          <WebsiteFields />
          <div className="flex flex-wrap gap-2 items-center"><span className="text-sm">{t("Land:")}{" "}{t(findCountry(sRegion)?.name ?? "")}</span><Button type="submit">{t("Lokal speichern")}</Button><Button type="button" variant="ghost" onClick={() => setManual(false)}>{t("Abbrechen")}</Button></div>
        </form>}
        <MrErminPanel />
        <HandoverPanel getWorkspace={() => workspaceRef.current} />
        <CampaignPanel />
        <AutodialPanel />
        <SmtpPanel />
        <MeetPanel />
          </SheetContent>
        </Sheet>
        {restored && leads.length === 0 && <section aria-label={t("Noch keine Leads")} className="max-w-4xl rounded-xl border border-dashed border-border p-5 space-y-3">
          <h2 className="font-semibold">{t("Noch keine Leads")}</h2>
          <p className="text-sm text-muted-foreground">{t("Suchen Sie nach Betrieben oder laden Sie Beispiel-Leads, um den Power-Dialer und das Einsprechen auszuprobieren.")}</p>
          <div className="flex flex-wrap gap-2"><Button onClick={loadSamples}><Plus /> {t("Beispiel-Leads laden")}</Button><Button variant="outline" onClick={() => void goSearch()}><Search /> {t("Zur Suche")}</Button></div>
        </section>}
        {restored && !guideHidden && sampleCount > 0 && <section aria-label={t("So starten Sie")} className="max-w-4xl rounded-xl border border-primary/40 bg-primary/5 p-4 space-y-3">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
            <h2 className="font-semibold min-w-0">{t("So starten Sie")}</h2>
            <Button size="sm" variant="ghost" onClick={hideGuide}>{t("Ausblenden")}</Button>
          </div>
          <ol className="grid gap-3 sm:grid-cols-3 text-sm">
            <li className="space-y-2"><p><strong>1. {t("Üben")}</strong> – {t("Mit den Beispiel-Leads wischen, Einwände lesen und ein Gespräch einsprechen. Die Nummern sind erfunden – bitte nicht anrufen.")}</p><Button size="sm" variant="outline" onClick={() => setView("dialer")}>{t("Power-Dialer öffnen")}</Button></li>
            <li className="space-y-2"><p><strong>2. {t("Eigene Leads suchen")}</strong> – {t("Zum Beispiel „Friseur in Berlin“. Treffer werden auf diesem Gerät gespeichert.")}</p><Button size="sm" variant="outline" onClick={() => void goSearch()}>{t("Zur Suche")}</Button></li>
            <li className="space-y-2"><p><strong>3. {t("Aufräumen")}</strong> – {t("Entfernen Sie die Beispiele, sobald Sie eigene Leads haben.")}</p><Button size="sm" variant="outline" onClick={removeSamples}>{t("Beispiel-Leads entfernen")}</Button></li>
          </ol>
        </section>}
        {view === "list" && <section className="border-y border-border py-4 space-y-3">
          <div className="text-sm font-semibold flex items-center gap-2"><Radar className="size-4 text-primary" /> {t("Leads finden")}</div>
          <div className="flex flex-wrap gap-2 items-center">
            <input ref={searchInput} aria-label={t("Suchbegriff")} value={sq} onChange={(e) => setSq(e.target.value)} onKeyDown={(e) => e.key === "Enter" && !busy && void runScraper()} placeholder={t("z. B. Friseur in Berlin Mitte")} className="flex-1 min-w-56 rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <select aria-label={t("Suchland")} value={sRegion} onChange={(e) => setSRegion(e.target.value)} className="rounded-lg border border-border bg-card px-3 py-2 text-sm">
              {searchCountryOptions}
            </select>
            <label className="text-sm flex items-center gap-1">{t("Seiten")}<input aria-label={t("Seiten")} type="number" min={1} max={5} value={pages} onChange={(e) => setPages(Math.min(5, Math.max(1, Number(e.target.value) || 1)))} className="w-14 rounded-lg border border-border bg-background px-2 py-2" /></label>
            <label className="text-sm flex items-center gap-1"><input type="checkbox" checked={noWeb} onChange={(e) => setNoWeb(e.target.checked)} /> {t("nur ohne Website")}</label>
            <label className="text-sm flex items-center gap-1"><input type="checkbox" checked={onlyPhone} onChange={(e) => setOnlyPhone(e.target.checked)} /> {t("nur mit wählbarer Nummer")}</label>
            <Button onClick={() => void runScraper()} disabled={busy || (online && cooldown.seconds > 0)} className="min-w-36 tabular-nums">{busy ? t("Bitte warten…") : online && cooldown.seconds > 0 ? t("Suchen in {0}", [cooldown.seconds >= 60 ? `${Math.ceil(cooldown.seconds / 60)} min` : `${cooldown.seconds}s`]) : t("Suchen")}</Button>
          </div>
          {msg && <p role="status" className={`text-sm ${msg.ok ? "text-primary" : "text-destructive"}`}>{t(msg.text)}</p>}
          {workspace.searches.length > 0 && <ul className="space-y-2">
            {workspace.searches.map((job, i) => <li key={JSON.stringify(job)} className="flex flex-wrap gap-2 items-center text-sm">
              <span>{t("Offener Suchauftrag:")} {job.query} · {job.region}</span>
              <Button size="sm" variant="outline" disabled={busy || (online && cooldown.seconds > 0)} onClick={() => void runScraper(job)}><RefreshCw /> {t("Erneut suchen")}</Button>
              <Button size="icon" variant="ghost" disabled={busy} title={t("Suchauftrag entfernen")} aria-label={t("Suchauftrag entfernen")} onClick={() => persist({ ...workspaceRef.current, searches: workspaceRef.current.searches.filter((_, index) => index !== i) })}><X /></Button>
            </li>)}
          </ul>}
        </section>}

        {view !== "dialer" && <div className="grid grid-cols-2 sm:grid-cols-6 lg:grid-cols-6 gap-2">
          <div data-testid="calls-today" className="flex flex-col items-start rounded-xl border border-primary/40 bg-primary/5 px-3 py-2">
            <div className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="size-3" /> {t("Anrufe heute")}</div>
            <div className="text-xl font-bold">{callsToday}</div>
          </div>
          {counts.map((c) => (
            <Button variant="ghost" key={c.id} aria-pressed={statusFilter === c.id} onClick={() => setStatusFilter(statusFilter === c.id ? "all" : c.id)}
              className={`h-auto flex-col items-start gap-0 rounded-xl border px-3 py-2 text-left transition ${statusFilter === c.id ? "border-primary bg-primary/10" : "border-border bg-card/40 hover:bg-card"}`}>
              <div className="text-xs text-muted-foreground">{t(c.label)}</div>
              <div className="text-xl font-bold">{c.n}</div>
            </Button>
          ))}
        </div>}

        <div className={view === "dialer" ? "mx-auto max-w-md space-y-2" : "flex flex-wrap gap-3 items-center"}>
          <label className={`flex items-center gap-2 rounded-lg border border-border bg-card/40 px-3 py-2 min-w-0 ${view === "dialer" ? "w-full" : "flex-1"}`}>
            <Search className="size-4 text-muted-foreground shrink-0" />
            <input aria-label={t("Suche")} value={searchDraft} onChange={(e) => setSearchDraft(e.target.value)} placeholder={t("Name, Stadt, Branche, Telefon, Notiz …")} className="bg-transparent outline-hidden text-sm w-full min-w-0" />
            {searchDraft && <span className="text-xs text-muted-foreground shrink-0 tabular-nums">{t("{0} Treffer", [filtered.length])}</span>}
            {searchDraft && <button type="button" aria-label={t("Suche leeren")} onClick={() => { setSearchDraft(""); setQ(""); }} className="text-muted-foreground hover:text-foreground shrink-0"><X className="size-4" /></button>}
          </label>
          <div className={view === "dialer" ? "grid grid-cols-2 gap-2" : "contents"}>
          <select aria-label={t("Land")} value={country} onChange={(e) => setCountry(e.target.value)} className="min-w-0 rounded-lg border border-border bg-card px-3 py-2 text-sm">
            <option value="all">{t("Alle Länder")} ({leads.length})</option>
            {filterCountryOptions}
          </select>
          {view === "dialer" && <select aria-label={t("Filter")} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as LeadFilter)} className="min-w-0 rounded-lg border border-border bg-card px-3 py-2 text-sm">
            {counts.map((c) => <option key={c.id} value={c.id}>{t(c.label)} ({c.n})</option>)}
          </select>}
          </div>
        </div>

        {view === "pipeline" && <section aria-label={t("Pipeline / CRM")} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {STATUSES.map((phase) => {
            const phaseLeads = pipelineGroups?.get(phase.id) ?? [];
            const limit = pipelineLimits[phase.id] ?? PIPELINE_PAGE_SIZE;
            const shown = phaseLeads.slice(0, limit);
            return <article key={phase.id} className="rounded-xl border border-border bg-card/40 p-4 space-y-3">
              <h2 className="font-semibold">{t(phase.label)} <span className="text-primary">{phaseLeads.length}</span></h2>
              <Button variant="outline" disabled={!phaseLeads.length || phase.id === "won" || phase.id === "rejected"} onClick={() => startPhase(phase.id)}>{t("Phase im Dialer starten")}</Button>
              <ul className="space-y-2">{shown.map((l) => <li key={l.id}>
                <button className="w-full text-left rounded-lg border border-border p-3 text-sm" onClick={async () => { await navigate({ search: (prev) => ({ ...prev, view: undefined }), replace: true, resetScroll: false }); setActiveId(l.id); setSearchFocus(l.id); }}>
                  <span className="block font-medium">{l.name}</span>
                  <span className="block text-xs text-muted-foreground">{l.city}{state[l.id]?.callbackAt ? ` · ${formatCallTime(state[l.id]?.callbackAt ?? "", locale)}` : ""}</span>
                </button>
              </li>)}</ul>
              {phaseLeads.length > limit && <Button variant="ghost" size="sm" className="w-full" onClick={() => setPipelineLimits((prev) => ({ ...prev, [phase.id]: limit + PIPELINE_PAGE_SIZE }))}>{t("Mehr laden ({0} weitere)", [phaseLeads.length - limit])}</Button>}
            </article>;
          })}
        </section>}
        {view !== "pipeline" && <div className="max-w-4xl">
          {nextDue && <div role="status" className={`sticky top-0 z-10 mb-3 flex flex-wrap items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold ${nextDue.u.level === "due" ? "border-red-500 bg-red-600 text-white" : "border-amber-400 bg-amber-300 text-amber-950"}`}>
            <span className="min-w-0 flex-1">{nextDue.u.minutes <= 0 ? t("🔥 Rückruf jetzt fällig: {0} · {1}", [nextDue.l.name, formatCallTime(state[nextDue.l.id]?.callbackAt ?? "", locale)]) : t("⏰ Nächster Rückruf in {0} Min: {1}", [nextDue.u.minutes, nextDue.l.name])}</span>
            <Button size="sm" variant="secondary" onClick={jumpToDue}>{t("Zum Termin")}</Button>
            <SnoozeButtons onSnooze={(o) => snooze(nextDue.l.id, o)} />
          </div>}
          {view === "list" && <ul className="space-y-2">
            {visible.length === 0 && <li className="text-sm text-muted-foreground p-6 text-center border border-dashed border-border rounded-xl">{t("Keine Leads für diese Auswahl.")}</li>}
            {visible.slice(0, listLimit).map((l) => {
              const call = state[l.id];
              const calls = call?.callLog ?? [];
              const isActiveRow = active?.id === l.id;
              return (
                <LeadRow key={l.id} lead={l} call={call} isDemo={DEMO_IDS.has(l.id)} isActive={isActiveRow} isEditing={editing?.id === l.id}
                  urgency={urgencyOf(l)} mrRef={mrRef} formatTime={formatTime}
                  onSelect={setActiveId} onCall={handleRowCall} onUpdate={update} onSnooze={snooze}
                  onToggleEdit={handleToggleEdit} onSaveEdit={saveEdit} onCancelEdit={handleCancelEdit}
                  onDelete={remove} onDownloadVcard={downloadVcard}
                  renderWebsiteFields={renderWebsiteFields} renderSnoozeButtons={renderSnoozeButtons}
                  activeDetail={isActiveRow ? (
                    <div className="mt-4 border-t border-border pt-4 space-y-4" onClick={(e) => e.stopPropagation()}>
                      {calls.length > 0 && <div data-testid={`call-history-${l.id}`} className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">{t("Anrufverlauf")}:</span> {[...calls].reverse().map((ts) => formatCallTime(ts, locale)).join(" · ")}
                      </div>}
                      <CockpitErrorBoundary key={l.id}><Script lead={l} st={call ?? { status: "new", note: "" }} onChange={(p, d) => update(l.id, p, d)} /></CockpitErrorBoundary>
                    </div>
                  ) : null} />
              );
            })}
            {visible.length > listLimit && <li className="pt-2 text-center">
              <Button variant="outline" onClick={() => setListLimit((n) => n + LIST_PAGE_SIZE)}>{t("{0} von {1} angezeigt – weitere {2} laden", [listLimit, visible.length, Math.min(LIST_PAGE_SIZE, visible.length - listLimit)])}</Button>
            </li>}
          </ul>}

        </div>}
        {view === "dialer" && restored && !pro && runnerLead && !proOpen && <div className="mx-auto grid max-w-md grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-primary/40 bg-primary/5 px-3 py-2 text-sm">
          <p className="min-w-0">{t("Testmodus: nur Beispiel-Leads. Eigene Leads im Dialer gibt es mit Pro.")}</p>
          <Button size="sm" onClick={() => setProOpen(true)}>{t("Pro freischalten")}</Button>
        </div>}
        {view === "dialer" && restored && (proOpen || (!pro && !runnerLead)) && <ProPanel onUnlocked={(value) => { setPro(true); setLicense(value); setProOpen(true); }} />}
        {view === "dialer" && pro && proOpen && <div className="mx-auto max-w-md"><Button className="w-full" onClick={() => setProOpen(false)}>{t("Weiter zum Power-Dialer")}</Button></div>}
        {view === "dialer" && !proOpen && (pro || runnerLead) && <DialerDeck key={runnerLead?.id ?? "none"} lead={runnerLead} st={runnerLead ? state[runnerLead.id] ?? { status: "new", note: "" } : { status: "new", note: "" }}
          armed={armed} onDisarm={() => setArmed(false)}
          remaining={remainingCount}
          onCall={(id) => persist(recordCall(workspaceRef.current, id, new Date()))}
          onUpdate={(id, patch, deferred) => update(id, patch, deferred)}
          onOutcome={(status, at) => advance(status, at)}
          onSkip={() => { if (!runnerLead) return; setArmed(true); const parked = [...skipped, runnerLead.id]; saveSession(completed, parked); setActiveId(nextDialerLead(dialerQueue(dialerPool, state, new Date(), parked), runnerLead.id, completed) ?? runnerLead.id); }}
          onRestart={() => { saveSession([], []); setActiveId(""); }}
          onEdit={async (lead) => { await navigate({ search: (prev) => ({ ...prev, view: undefined }), replace: true, resetScroll: false }); setActiveId(lead.id); setEditing(lead); setSearchFocus(lead.id); }}
          onDelete={(lead) => remove(lead)} />}
      </main>
    </div>
  );
}

function websiteFields(fields: FormData): Pick<Lead, "website"> {
  const website = String(fields.get("website") ?? "").trim();
  return { website: website || (fields.get("noWebsite") ? null : undefined) };
}

function WebsiteFields({ lead }: { lead?: Lead }) {
  const { t } = useI18n();
  return <div className="space-y-2">
    <label className="block text-xs text-muted-foreground">{t("Website-Adresse (optional)")}<input name="website" type="url" defaultValue={lead?.website ?? ""} className="block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground" /></label>
    <label className="flex items-center gap-2 text-sm"><input name="noWebsite" type="checkbox" defaultChecked={lead ? hasNoWebsite(lead) : false} />{t("Keine Website bestätigt (sonst unbekannt)")}</label>
  </div>;
}

function SnoozeButtons({ onSnooze }: { onSnooze: (o: Snooze | "done") => void }) {
  const { t } = useI18n();
  const opts: [Snooze | "done", string][] = [["hour", "+1 Std"], ["tomorrow", "Morgen"], ["twoDays", "In 2 Tagen"], ["week", "Nächste Woche"], ["done", "Erledigt"]];
  return <span className="flex flex-wrap gap-1" aria-label={t("Wiedervorlage")}>{opts.map(([o, label]) => <button key={o} type="button" onClick={(e) => { e.stopPropagation(); onSnooze(o); }} className="rounded-md border border-current/40 bg-background/20 px-2 py-0.5 text-xs font-semibold hover:bg-background/40">{t(label)}</button>)}</span>;
}

function downloadCsv(csv: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `locallift-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function downloadFile(content: string, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type: "application/json" }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function downloadJson(workspace: Workspace) {
  downloadFile(JSON.stringify(workspace, null, 2), "locallift-sicherung.json");
}

function downloadVcard(l: Lead) {
  const blob = new Blob([vcardText(l)], { type: "text/vcard;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${l.name.replace(/[^\w-]+/g, "_")}.vcf`;
  a.click();
  URL.revokeObjectURL(a.href);
}

const DATE_FORMATTERS = {
  de: new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" }),
  en: new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" }),
};

function formatCallTime(iso: string, locale: "de" | "en") {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return DATE_FORMATTERS[locale].format(date);
}

function pitchFor(lead: Lead, st: CallState, tr: (s: string, v?: readonly unknown[]) => string) {
  const ai = st.aiPitch;
  const standard = tr("Guten Tag, spreche ich mit dem Inhaber von {0}? Mein Name ist … von LocalLift. {1}aber Kunden in {2} finden Sie online ohne eigene Website kaum. Wir haben Ihnen deshalb kostenlos eine Vorschau-Webseite erstellt. Darf ich Ihnen den Link kurz per WhatsApp schicken?", [lead.name, lead.rating ? tr("Sie haben auf Google tolle {0} Sterne aus {1} Bewertungen, ", [lead.rating, lead.rating_count]) : "", lead.city]);
  return { pitch: ai?.opener ?? standard, objections: [...(ai?.objections.length ? ai.objections : OBJECTIONS.map((o) => ({ q: tr(o.q), a: tr(o.a) }))), { q: tr(SOURCE_OBJECTION.q), a: tr(SOURCE_OBJECTION.a) }] };
}

function Script({ lead, st, onChange, compact = false }: { lead: Lead; st: CallState; onChange: (p: Partial<CallState>, deferred?: boolean) => void; compact?: boolean }) {
  const { t, locale } = useI18n();
  const [obj, setObj] = useState<number | null>(null);
  const [copyMessage, setCopyMessage] = useState("");
  const gen = useServerFn(generatePitch);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState("");
  const createAi = async () => {
    setAiBusy(true); setAiError("");
    try {
      const res = await gen({ data: { prompt: pitchPrompt(lead, st, loadCampaign(getSafeLocalStorage()), locale) } });
      if (res.ok) onChange({ aiPitch: res.pitch }); else setAiError(res.error);
    } catch { setAiError("KI derzeit nicht erreichbar. Standard-Leitfaden verwenden."); }
    finally { setAiBusy(false); }
  };
  const ai = st.aiPitch;
  const { pitch, objections } = pitchFor(lead, st, t);
  const [meetUrl, setMeetUrl] = useState<string | null>(null);
  const [jitsiUrl, setJitsiUrl] = useState<string | null>(null);
  const [meetingMessage, setMeetingMessage] = useState("");
  useEffect(() => {
    const storage = getSafeLocalStorage();
    setMeetUrl(safeHttpUrl(loadMeetUrl(storage)));
    setJitsiUrl(loadLeadMeeting(storage, lead.id));
    setMeetingMessage("");
  }, [lead.id]);
  const preview = safeHttpUrl(st.previewUrl);
  const currentMeeting = jitsiUrl ?? meetUrl;
  const invitation = currentMeeting ? meetingInvitation(lead, currentMeeting, preview) : null;
  const wa = whatsappAppUrl(lead.phone, lead.region, invitation ?? walkthroughText(lead, preview, null));
  return (
    <section className="space-y-4">
      {!compact && <div>
        <div className="text-xs text-muted-foreground">{t("Gesprächsleitfaden")}</div>
        <h2 className="font-display font-bold text-lg">{lead.name}</h2>
        <div className="text-sm text-muted-foreground">{displayPhone(lead.phone, lead.region) || t("Keine Nummer")}</div>
      </div>}
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" onClick={createAi} disabled={aiBusy}><Sparkles /> {aiBusy ? t("KI schreibt …") : ai ? t("KI-Pitch neu erstellen") : t("KI-Pitch erstellen")}</Button>
        {ai && <span className="text-xs text-muted-foreground">{t("KI-Pitch")} · {new Date(ai.generatedAt).toLocaleString(locale)}</span>}
      </div>
      {aiError && <p role="alert" className="text-xs text-destructive">{t(aiError)}</p>}
      <p className={`text-sm leading-relaxed rounded-xl p-3 ${ai ? "bg-primary/10 border border-primary/30" : "bg-secondary/50"}`}>{pitch}</p>
      <Button variant="ghost" onClick={async () => {
        try { await navigator.clipboard.writeText(pitch); setCopyMessage(t("Kopiert.")); }
        catch { setCopyMessage(t("Kopieren nicht verfügbar. Text bitte markieren und kopieren.")); }
      }} className="text-xs inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"><Copy className="size-3" /> {t("Text kopieren")}</Button>
      {copyMessage && <p role="status" className="text-xs text-muted-foreground">{t(copyMessage)}</p>}
      {!compact && <div>
        <div className="text-xs text-muted-foreground mb-2">{t("Einwände")}</div>
        <div className="flex flex-wrap gap-2">
          {objections.map((o, i) => (
            <Button variant="ghost" key={`${i}-${o.q}`} onClick={() => setObj(obj === i ? null : i)} className={`text-xs rounded-full border px-3 py-1 h-auto whitespace-normal text-left ${obj === i ? "border-primary bg-primary/10" : "border-border"}`}>{o.q}</Button>
          ))}
        </div>
        {obj !== null && <p className="mt-2 text-sm rounded-xl border border-border p-3">{objections[obj]?.a ?? ""}</p>}
      </div>}
      {!compact && <div>
        <div className="text-xs text-muted-foreground mb-2">{t("Ergebnis")}</div>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <Button variant="ghost" key={s.id} onClick={() => onChange({ status: s.id })} className={`text-xs rounded-lg border px-2.5 py-1 ${st.status === s.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-secondary"}`}>{t(s.label)}</Button>
          ))}
        </div>
      </div>}
      <textarea aria-label={t("Notiz")} value={st.note} onChange={(e) => onChange({ note: e.target.value }, true)} placeholder={t("Notiz: Ansprechpartner, Rückrufzeit …")} className="w-full min-h-24 rounded-xl border border-border bg-background p-3 text-sm" />
      <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 space-y-2" data-testid="walkthrough">
        <div className="text-sm font-semibold">{t("Mitklick-Vorführung")}</div>
        <p className="text-xs text-muted-foreground">{t("Link senden und sagen: „Ich habe Ihnen gerade den Link geschickt – tippen Sie einfach mal drauf.“ Der Kunde scrollt selbst, Sie führen ihn mit der Stimme.")}</p>
        <label className="block text-xs text-muted-foreground space-y-1">{t("Link zum Entwurf (von MrErmin)")}
          <input type="text" inputMode="url" value={st.previewUrl ?? ""} onChange={(e) => onChange({ previewUrl: e.target.value }, true)} placeholder="https://…" className="block w-full rounded-md border border-border bg-background px-2 py-2 text-sm text-foreground" /></label>
        <p className="text-xs text-muted-foreground">{t("Erst „Build with MrErmin“ öffnen. Den Link der fertigen Vorschau hier einfügen. Der Kunde öffnet ihn selbst, während Sie erklären.")}</p>
        {st.previewUrl && !preview && <p role="alert" className="text-xs text-destructive">{t("Bitte einen gültigen Link eintragen.")}</p>}
        <div className="space-y-2" data-testid="jitsi-meeting">
          <div className="text-sm font-semibold">{t("Kostenloser Videocall (Jitsi)")}</div>
          <p className="text-xs text-muted-foreground">{t("Jitsi ist kostenlos; Internetdaten können kosten. Keine normalen Telefonanrufe.")}</p>
          <ol className="space-y-2 text-sm list-decimal pl-5">
            <li>{t("Link erstellen: kein Konto oder Link muss hier eingetragen werden.")}</li>
            <li>{t("Raum öffnen: bei Jitsi als Gastgeber anmelden und Mikrofon erlauben.")}</li>
            <li>{t("Kunden einladen: WhatsApp-Nachricht senden. Der Kunde braucht kein Konto.")}</li>
          </ol>
          {!jitsiUrl && <Button type="button" variant="outline" className="w-full" onClick={() => {
            try {
              const storage = getSafeLocalStorage();
              setJitsiUrl(createLeadMeeting(storage, lead.id));
              setMeetingMessage(storage.isPersistent() ? "Link auf diesem Gerät gespeichert." : "Link nur vorübergehend gespeichert – bitte kopieren.");
            } catch { setMeetingMessage("Link konnte nicht erstellt werden. Bitte erneut versuchen."); }
          }}><Video className="size-4" /> {t("Videocall-Link erstellen")}</Button>}
          {jitsiUrl && <>
            <input aria-label={t("Videocall-Link")} readOnly value={jitsiUrl} className="w-full min-w-0 rounded-md border border-border bg-background p-2 text-xs" onFocus={(e) => e.target.select()} />
            <a href={jitsiUrl} target="_blank" rel="noopener noreferrer" className="flex justify-center items-center gap-2 rounded-lg bg-primary text-primary-foreground py-3 font-semibold"><Video className="size-4" />{t("Raum öffnen & anmelden")}</a>
            <p className="text-xs text-muted-foreground">{t("LocalLift kann nicht erkennen, ob Sie bei Jitsi angemeldet sind. Erst im Raum Ton testen, dann die Einladung senden.")}</p>
            <Button type="button" size="sm" variant="outline" className="w-full" onClick={async () => {
              try { await navigator.clipboard.writeText(jitsiUrl); setMeetingMessage("Kopiert."); }
              catch { setMeetingMessage("Kopieren nicht verfügbar. Text bitte markieren und kopieren."); }
            }}><Copy className="size-3" /> {t("Videocall-Link kopieren")}</Button>
            <p className="text-xs text-muted-foreground">{t("Zuerst „Meeting öffnen“ und bei Jitsi anmelden, etwa mit Google. Danach den Kunden einladen; er braucht kein Konto. Mikrofon freigeben. Mit dem Link können andere beitreten – nur dem Kunden senden.")}</p>
            <p className="text-xs text-muted-foreground">{t("Am Handy: Kunde öffnet den Entwurf selbst. Falls beim Wechsel in den Browser der Ton stoppt, die kostenlose Jitsi-App verwenden.")}</p>
          </>}
          {meetingMessage && <p role="status" className="text-xs text-muted-foreground">{t(meetingMessage)}</p>}
        </div>
        {wa && <a href={wa} className="flex items-center justify-center gap-2 rounded-xl bg-gradient-primary text-primary-foreground py-2.5 text-sm font-medium"><MessageCircle className="size-4" /> {currentMeeting ? t("Videocall per WhatsApp einladen") : preview ? t("Entwurf per WhatsApp schicken") : t("Vorschau per WhatsApp senden")}</a>}
        <div className="grid grid-cols-2 gap-2">
          {preview && <a href={preview} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1 rounded-xl border border-border py-2 text-xs font-medium hover:bg-secondary"><ExternalLink className="size-4" /> {t("Entwurf öffnen")}</a>}
          {currentMeeting && <a href={currentMeeting} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1 rounded-xl border border-border py-2 text-xs font-medium hover:bg-secondary"><Video className="size-4" /> {t("Meeting öffnen")}</a>}
        </div>
      </div>
      {lead.email && <EmailComposer lead={lead} invitation={invitation} />}
    </section>
  );
}

function MeetPanel() {
  const { t } = useI18n();
  const [url, setUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => { setUrl(loadMeetUrl(getSafeLocalStorage())); }, []);
  if (url === null) return null;
  return (
    <section aria-label={t("Optionaler Meeting-Dienst")} className="rounded-xl border border-border p-3">
      <details className="mt-3"><summary className="cursor-pointer text-sm">{t("Optional: vorhandenen Google-Meet- oder Zoom-Link nutzen")}</summary>
      <form className="mt-3 space-y-2" onSubmit={(e) => { e.preventDefault(); if (url.trim() && !safeHttpUrl(url)) { setMsg("Bitte einen gültigen Link eintragen."); return; } saveMeetUrl(getSafeLocalStorage(), url); setMsg("Gespeichert."); }}>
        <input type="text" inputMode="url" aria-label={t("Mein Meeting-Link (Google Meet / Zoom)")} value={url} onChange={(e) => { setUrl(e.target.value); setMsg(""); }} placeholder="https://meet.google.com/abc-defg-hij" className="block w-full rounded-md border border-border bg-background px-2 py-2 text-sm text-foreground" />
        <p className="text-xs text-muted-foreground">{t("Optional. Wird in jede WhatsApp-Vorschau mitgeschickt. Nur auf diesem Gerät gespeichert.")}</p>
        <div className="flex items-center gap-2"><Button type="submit" size="sm">{t("Speichern")}</Button>{msg && <span role="status" className="text-xs text-muted-foreground">{t(msg)}</span>}</div>
      </form>
      </details>
    </section>
  );
}

function AutodialPanel() {
  const { t } = useI18n();
  const [v, setV] = useState<string>("off");
  useEffect(() => { const d = loadAutodial(getSafeLocalStorage()); setV(d === null ? "off" : String(d)); }, []);
  return <label className="block border-y border-border py-4 text-sm font-semibold">{t("Automatisch anrufen nach dem Wischen")}
    <select aria-label={t("Automatisch anrufen nach dem Wischen")} value={v} onChange={(e) => { setV(e.target.value); saveAutodial(getSafeLocalStorage(), e.target.value === "off" ? null : Number(e.target.value)); }} className="mt-1 block w-full rounded-md border border-border bg-background px-3 py-2 font-normal">
      <option value="off">{t("Aus")}</option>
      {Array.from({ length: 10 }, (_, i) => <option key={i} value={String(i)}>{i === 0 ? t("Sofort (0 Sekunden)") : t("Nach {0} Sekunden", [i])}</option>)}
    </select>
    <span className="mt-1 block text-xs font-normal text-muted-foreground">{t("Wählt immer den günstigsten Weg: WhatsApp bei Handynummern, sonst normaler Anruf.")}</span>
  </label>;
}

function CampaignPanel() {
  const { t } = useI18n();
  const [c, setC] = useState<Campaign | null>(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => { setC(loadCampaign(getSafeLocalStorage())); }, []);
  if (!c) return null;
  return (
    <details className="border-y border-border py-4">
      <summary className="text-sm font-semibold flex items-center gap-2 cursor-pointer"><Settings2 className="size-4 text-primary" /> {t("Was verkaufen wir? (Vorgaben für den KI-Pitch)")}</summary>
      <form className="mt-3 space-y-2" onSubmit={(e) => { e.preventDefault(); saveCampaign(getSafeLocalStorage(), c); setSaved(true); }}>
        <label className="block text-xs text-muted-foreground space-y-1">{t("Produkte (eins pro Zeile, mit kurzer Beschreibung und Zielgruppe)")}
          <textarea value={c.products} onChange={(e) => { setC({ ...c, products: e.target.value }); setSaved(false); }} className="block w-full min-h-28 rounded-md border border-border bg-background p-2 text-sm text-foreground" /></label>
        <label className="block text-xs text-muted-foreground space-y-1">{t("Aktuelle Aktion / Aufhänger (optional)")}
          <input value={c.hook} onChange={(e) => { setC({ ...c, hook: e.target.value }); setSaved(false); }} className="block w-full rounded-md border border-border bg-background px-2 py-2 text-sm text-foreground" /></label>
        <div className="flex items-center gap-2"><Button type="submit" size="sm">{t("Vorgaben speichern")}</Button>{saved && <span role="status" className="text-xs text-muted-foreground">{t("Gespeichert.")}</span>}</div>
      </form>
    </details>
  );
}

function EmailComposer({ lead, invitation }: { lead: Lead; invitation: string | null }) {
  const { t, locale } = useI18n();
  const send = useServerFn(sendEmail);
  const [open, setOpen] = useState(false);
  const [smtp, setSmtp] = useState<SmtpSettings | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const start = () => { const d = mailDraft(lead, locale); setSubject(d.subject); setBody(d.body); setSmtp(loadSmtp(getSafeLocalStorage())); setMsg(null); setOpen(true); };
  const submit = async () => {
    if (!smtp || !lead.email) return;
    setBusy(true); setMsg(null);
    try {
      const r = await send({ data: { smtp, to: lead.email, subject, text: body } });
      setMsg(r.ok ? { ok: true, text: t("E-Mail gesendet an {0}.", [lead.email]) } : { ok: false, text: t(r.error) });
    } catch { setMsg({ ok: false, text: t("E-Mail konnte nicht gesendet werden – SMTP-Einstellungen prüfen.") }); }
    finally { setBusy(false); }
  };
  if (!open) return <button type="button" onClick={start} className="w-full flex items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm font-medium hover:bg-secondary"><Mail className="size-4" /> {t("Follow-up per E-Mail")}</button>;
  return (
    <div className="rounded-xl border border-border p-3 space-y-2" data-testid="email-composer">
      <div className="text-xs text-muted-foreground">{t("An:")} {lead.email}</div>
      <input aria-label={t("Betreff")} value={subject} onChange={(e) => setSubject(e.target.value)} className="block w-full rounded-md border border-border bg-background px-2 py-2 text-sm" />
      <textarea aria-label={t("Nachricht")} value={body} onChange={(e) => setBody(e.target.value)} className="block w-full min-h-32 rounded-md border border-border bg-background p-2 text-sm" />
      {invitation && <Button type="button" size="sm" variant="outline" onClick={() => setBody((previous) => previous.includes(invitation) ? previous : `${previous}\n\n${invitation}`)}>{t("Videocall-Einladung einfügen")}</Button>}
      {!smtp && <p className="text-xs text-muted-foreground">{t("Noch keine SMTP-Einstellungen hinterlegt – oben unter „Meine E-Mail (SMTP)“ eintragen oder das E-Mail-Programm nutzen.")}</p>}
      {msg && <p role={msg.ok ? "status" : "alert"} className={`text-xs ${msg.ok ? "text-primary" : "text-destructive"}`}>{msg.text}</p>}
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" disabled={!smtp || busy || !subject.trim() || !body.trim()} onClick={() => void submit()}>{busy ? t("Wird gesendet…") : t("Jetzt senden")}</Button>
        <a href={`mailto:${lead.email ?? ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`} className="inline-flex items-center rounded-md border border-border px-3 text-xs hover:bg-secondary">{t("Im E-Mail-Programm öffnen")}</a>
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>{t("Schließen")}</Button>
      </div>
    </div>
  );
}

function SmtpPanel() {
  const { t } = useI18n();
  const [s, setS] = useState<SmtpSettings | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => { setS(loadSmtp(getSafeLocalStorage()) ?? EMPTY_SMTP); }, []);
  if (!s) return null;
  const set = (p: Partial<SmtpSettings>) => { setS({ ...s, ...p }); setMsg(""); };
  const field = "block w-full rounded-md border border-border bg-background px-2 py-2 text-sm text-foreground";
  return (
    <details className="border-b border-border pb-4">
      <summary className="text-sm font-semibold flex items-center gap-2 cursor-pointer"><Mail className="size-4 text-primary" /> {t("Meine E-Mail (SMTP)")}</summary>
      <form className="mt-3 grid sm:grid-cols-2 gap-2" onSubmit={(e) => { e.preventDefault(); if (!s.host.trim() || !/^\S+@\S+\.\S+$/.test(s.fromEmail)) { setMsg("Bitte Server und Absender-Adresse eintragen."); return; } saveSmtp(getSafeLocalStorage(), s); setMsg("Gespeichert."); }}>
        <label className="text-xs text-muted-foreground space-y-1">{t("SMTP-Server")}<input value={s.host} onChange={(e) => set({ host: e.target.value })} placeholder="smtp.gmail.com" className={field} /></label>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs text-muted-foreground space-y-1">{t("Verschlüsselung")}<select value={s.security} onChange={(e) => { const v = e.target.value as SmtpSettings["security"]; set({ security: v, port: defaultPort(v) }); }} className={field}><option value="starttls">STARTTLS</option><option value="ssl">SSL/TLS</option><option value="none">{t("Keine")}</option></select></label>
          <label className="text-xs text-muted-foreground space-y-1">{t("Port")}<input type="number" value={s.port} onChange={(e) => set({ port: Number(e.target.value) || 0 })} className={field} /></label>
        </div>
        <label className="text-xs text-muted-foreground space-y-1">{t("Benutzername")}<input value={s.user} autoComplete="username" onChange={(e) => set({ user: e.target.value })} className={field} /></label>
        <label className="text-xs text-muted-foreground space-y-1">{t("Passwort / App-Passwort")}<input type="password" autoComplete="current-password" value={s.pass} onChange={(e) => set({ pass: e.target.value })} className={field} /></label>
        <label className="text-xs text-muted-foreground space-y-1">{t("Absender-Adresse")}<input type="email" value={s.fromEmail} onChange={(e) => set({ fromEmail: e.target.value })} className={field} /></label>
        <label className="text-xs text-muted-foreground space-y-1">{t("Absender-Name")}<input value={s.fromName} onChange={(e) => set({ fromName: e.target.value })} className={field} /></label>
        <p className="sm:col-span-2 text-xs text-muted-foreground">{t("Nur auf diesem Gerät gespeichert und nur beim Senden übertragen. Bei Gmail ein App-Passwort verwenden.")}</p>
        <div className="sm:col-span-2 flex items-center gap-2"><Button type="submit" size="sm">{t("Speichern")}</Button><Button type="button" size="sm" variant="ghost" onClick={() => { saveSmtp(getSafeLocalStorage(), null); setS(EMPTY_SMTP); setMsg("Entfernt."); }}>{t("Entfernen")}</Button>{msg && <span role="status" className="text-xs text-muted-foreground">{t(msg)}</span>}</div>
      </form>
    </details>
  );
}

type DeckProps = {
  armed: boolean; onDisarm: () => void;
  lead: Lead | undefined; st: CallState; remaining: number;
  onCall: (id: string) => void; onUpdate: (id: string, patch: Partial<CallState>, deferred?: boolean) => void;
  onOutcome: (status: CallState["status"], callbackAt?: string) => void;
  onSkip: () => void; onRestart: () => void; onEdit: (lead: Lead) => void; onDelete: (lead: Lead) => void;
};

function DialerDeck({ armed, onDisarm, lead, st, remaining, onCall, onUpdate, onOutcome, onSkip, onRestart, onEdit, onDelete }: DeckProps) {
  const { t, locale } = useI18n();
  const mrRef = useMrErminRef();
  const card = useRef<SwipeCardHandle>(null);
  const [obj, setObj] = useState<number | null>(null);
  const [more, setMore] = useState(false);
  const [picker, setPicker] = useState(false);
  const [draft, setDraft] = useState(st.callbackAt ?? "");
  const [msg, setMsg] = useState("");
  const [jitsi, setJitsi] = useState<string | null>(null);
  const handleY = useRef<number | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  useEffect(() => {
    if (!armed) return;
    onDisarm();
    const delay = loadAutodial(getSafeLocalStorage());
    if (delay !== null && lead?.phone) setCountdown(delay);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) { dialNowRef.current(); return; }
    const id = setTimeout(() => setCountdown((c) => (c === null ? null : c - 1)), 1000);
    return () => clearTimeout(id);
  }, [countdown]);
  const dialNowRef = useRef(() => {});
  useEffect(() => { if (lead) setJitsi(loadLeadMeeting(getSafeLocalStorage(), lead.id)); }, [lead]);
  if (!lead) return <section className="mx-auto max-w-md rounded-3xl border border-dashed border-border p-8 text-center space-y-3">
    <p className="text-sm text-muted-foreground">{t("Keine Leads für diese Auswahl.")}</p>
    <Button variant="outline" onClick={onRestart}>{t("Auswahl neu starten")}</Button>
  </section>;
  const { pitch, objections } = pitchFor(lead, st, t);
  const tel = telUrl(lead.phone, lead.region);
  const invitation = jitsi ? meetingInvitation(lead, jitsi, safeHttpUrl(st.previewUrl)) : null;
  const waApp = whatsappAppUrl(lead.phone, lead.region, invitation ?? undefined);
  const canWa = !!waApp && phoneKind(lead.phone, lead.region) !== "landline";
  const calls = st.callLog ?? [];
  const dialHref = canWa ? waApp : tel;
  const dialNow = () => { setCountdown(null); if (!dialHref) return; onCall(lead.id); window.location.href = dialHref; };
  dialNowRef.current = dialNow;
  const stamps: Record<SwipeDir, string> = { right: t("Interesse"), left: t("Absage"), up: t("Nicht erreicht"), down: t("Rückruf") };
  const swipe = (dir: SwipeDir) => {
    if (dir === "down") { setDraft(st.callbackAt ?? ""); setPicker(true); return; }
    onOutcome(SWIPE_OUTCOME[dir], dir === "right" ? undefined : "");
  };
  const video = () => {
    try {
      const url = jitsi ?? createLeadMeeting(getSafeLocalStorage(), lead.id);
      setJitsi(url); window.open(url, "_blank", "noopener,noreferrer");
      setMsg(t("Videoraum geöffnet. Bei Jitsi als Gastgeber anmelden, dann den Einladungslink an den Kunden senden."));
    } catch { setMsg(t("Link konnte nicht erstellt werden. Bitte erneut versuchen.")); }
  };
  const openMore = () => setMore(true);
  const round = "size-14 rounded-full shadow-md border-2 bg-background";
  return (
    <section aria-label={t("Power-Dialer")} className="mx-auto max-w-md space-y-3">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{t("{0} Kontakte verbleiben in dieser Auswahl", [remaining])}</span>
        <button type="button" className="underline" onClick={onRestart}>{t("Auswahl neu starten")}</button>
      </div>
      {countdown !== null && dialHref && <div role="status" data-testid="autodial" className="flex items-center gap-2 rounded-2xl border border-green-600/50 bg-green-600/10 p-2 text-sm">
        <span className="flex-1 min-w-0">{t("Ruft an in {0}s …", [countdown])} ({canWa ? "WhatsApp" : t("Telefon")})</span>
        <Button size="sm" onClick={dialNow}>{t("Sofort anrufen")}</Button>
        <Button size="sm" variant="ghost" onClick={() => setCountdown(null)}>{t("Abbrechen")}</Button>
      </div>}
      <SwipeCard ref={card} stamps={stamps} onSwipe={swipe} stays={(d) => d === "down"}>
        <article data-testid={`lead-${lead.id}`} id={`lead-${lead.id}`} className="rounded-3xl border border-border bg-card shadow-xl overflow-hidden flex flex-col min-h-[62dvh]">
          <div className="bg-gradient-primary text-primary-foreground p-4 space-y-1">
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-display text-2xl font-bold leading-tight min-w-0 break-words">{findCountry(lead.region)?.flag} {lead.name}</h2>
              <span className="shrink-0 rounded-full bg-background/20 px-2 py-0.5 text-xs">{t(STATUSES.find((s) => s.id === st.status)?.label ?? "")}</span>
            </div>
            <p className="text-sm opacity-90 truncate"><MapPin className="inline size-3" /> {DEMO.some((d) => d.id === lead.id) ? t(lead.category) : lead.category} · {lead.city}</p>
            <p className="text-xs opacity-90">{lead.rating ? <><Star className="inline size-3" /> {lead.rating} ({lead.rating_count}) · </> : null}{hasNoWebsite(lead) ? t("Keine Website") : lead.website ? t("Website vorhanden") : t("Website-Status unbekannt")}{calls.length ? ` · ${t("{0}× angerufen", [calls.length])}` : ""}</p>
          </div>
          <div className="p-4 space-y-3 flex-1 flex flex-col">
            <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
              {canWa ? <a href={waApp ?? undefined} onClick={() => onCall(lead.id)} data-testid="call-whatsapp" className="flex flex-col items-center gap-1 rounded-2xl bg-green-600 text-white py-3"><MessageCircle className="size-5" />{jitsi ? t("Einladen") : t("WhatsApp (0 €)")}</a> : <span data-testid="call-whatsapp" aria-disabled="true" className="flex flex-col items-center gap-1 rounded-2xl border border-dashed border-border bg-muted py-3 text-muted-foreground"><MessageCircle className="size-5" />{tel ? t("Festnetz – kein WhatsApp") : "WhatsApp"}</span>}
              {tel ? <a href={tel} onClick={() => onCall(lead.id)} className={`flex flex-col items-center gap-1 rounded-2xl py-3 ${canWa ? "border border-border text-muted-foreground" : "bg-primary text-primary-foreground"}`}><Phone className="size-5" />{canWa ? t("Telefon (kostet)") : t("Anrufen")}</a> : <span className="flex flex-col items-center gap-1 rounded-2xl border border-dashed border-border py-3 text-muted-foreground"><Phone className="size-5" />{t("Keine Nummer")}</span>}
              <button type="button" onClick={video} className="flex flex-col items-center gap-1 rounded-2xl border border-border py-3"><Video className="size-5" />{jitsi ? t("Videoraum") : t("Videocall")}</button>
            </div>
            {jitsi && !canWa && <div data-no-swipe className="rounded-xl border border-border p-3 space-y-2">
              <p className="text-xs text-muted-foreground">{t("Festnetz: Fragen Sie nach einer E-Mail-Adresse. Der Kunde öffnet den Link auf einem Gerät mit Internet.")}</p>
              <div className="grid grid-cols-2 gap-2">
                <Button type="button" variant="outline" className="h-auto min-h-11 whitespace-normal" onClick={async () => {
                  try { await navigator.clipboard.writeText(invitation ?? jitsi); setMsg(t("Einladung kopiert.")); }
                  catch { setMsg(t("Kopieren nicht verfügbar. Text bitte markieren und kopieren.")); }
                }}><Copy className="size-4 shrink-0" />{t("Link kopieren")}</Button>
                <a href={`mailto:${lead.email ?? ""}?subject=${encodeURIComponent(t("Einladung zum Videocall"))}&body=${encodeURIComponent(invitation ?? jitsi)}`} className="flex items-center justify-center gap-2 rounded-md border border-border min-h-11 px-2 py-2 text-sm font-medium"><Mail className="size-4 shrink-0" />{t("Per E-Mail senden")}</a>
              </div>
              <input aria-label={t("Videocall-Link")} readOnly value={jitsi} onFocus={(e) => e.target.select()} className="block w-full min-w-0 rounded-md border border-border bg-background p-2 text-xs" />
            </div>}
            {msg && <p role="status" className="text-xs text-muted-foreground">{msg}</p>}
            <button type="button" onClick={openMore} className="w-full text-left text-sm leading-snug rounded-xl bg-secondary/50 p-3"><span className="line-clamp-3">{st.aiPitch ? "✨ " : ""}{pitch}</span></button>
            <div>
              <div className="text-xs font-semibold text-muted-foreground mb-1.5">{t("Einwände")}</div>
              <div className="flex flex-wrap gap-1.5">
                {objections.map((o, i) => <button type="button" key={`${i}-${o.q}`} onClick={() => setObj(obj === i ? null : i)} aria-pressed={obj === i} className={`text-xs rounded-full border px-3 py-1.5 ${obj === i ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{o.q}</button>)}
              </div>
              {obj !== null && <p className="mt-2 text-sm rounded-xl border border-primary/40 bg-primary/5 p-3">{objections[obj]?.a ?? ""}</p>}
            </div>
            <div className="flex-1" />
            <div data-no-swipe className="border-t border-border pt-3">
              <CockpitErrorBoundary><VoiceDebrief key={lead.id} leadName={lead.name} onApply={(d) => { onUpdate(lead.id, applyDebrief(st, d)); onOutcome(d.status, d.callbackAt); }} /></CockpitErrorBoundary>
            </div>
            <button type="button" data-no-swipe aria-label={t("Profil erweitern")} onClick={openMore}
              onPointerDown={(e) => { handleY.current = e.clientY; }}
              onPointerUp={(e) => { if (handleY.current !== null && e.clientY - handleY.current < -20) openMore(); handleY.current = null; }}
              className="flex flex-col items-center gap-0.5 pt-1 text-xs text-muted-foreground touch-none">
              <span className="h-1.5 w-12 rounded-full bg-muted-foreground/40" />
              <span className="flex items-center gap-1"><ChevronUp className="size-3" /> {t("Leitfaden, KI, Notizen & Demo")}</span>
            </button>
          </div>
        </article>
      </SwipeCard>
      <p className="text-center text-[11px] text-muted-foreground">{t("← Absage · → Interesse · ↑ Nicht erreicht · ↓ Rückruf")}</p>
      {picker && <div className="rounded-2xl border border-sky-500/50 bg-card p-3 space-y-2" role="group" aria-label={t("Rückruf planen")}>
        <label className="block text-xs">{t("Neuer Rückruftermin")}<input aria-label={t("Neuer Rückruftermin")} type="datetime-local" value={draft} onChange={(e) => setDraft(e.target.value)} className="block w-full border border-border rounded-lg p-2 bg-background" /></label>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => onOutcome("callback", snoozeCallback(undefined, "hour", new Date()))}>{t("+1 Std")}</Button>
          <Button size="sm" onClick={() => onOutcome("callback", snoozeCallback(undefined, "tomorrow", new Date()))}>{t("Morgen")}</Button>
          <Button size="sm" onClick={() => { if (!draft || new Date(draft).getTime() <= Date.now()) { setMsg(t("Bitte einen zukünftigen Rückruftermin wählen.")); return; } onOutcome("callback", draft); }}>{t("Termin speichern & weiter")}</Button>
          <Button size="sm" variant="ghost" onClick={() => setPicker(false)}>{t("Abbrechen")}</Button>
        </div>
      </div>}
      <div className="flex items-center justify-center gap-3" aria-label={t("Gespräch abschließen")} role="group">
        <Button variant="ghost" className={`${round} border-red-500 text-red-500`} aria-label={t("Absage & weiter")} onClick={() => card.current?.fling("left")}><X className="size-6" /></Button>
        <Button variant="ghost" className={`${round} border-amber-500 text-amber-500`} aria-label={t("Nicht erreicht & weiter")} onClick={() => card.current?.fling("up")}><PhoneOff className="size-6" /></Button>
        <Button variant="ghost" className="size-10 rounded-full border border-border" aria-label={t("Überspringen")} onClick={onSkip}><SkipForward className="size-4" /></Button>
        <Button variant="ghost" className={`${round} border-sky-500 text-sky-500`} aria-label={t("Rückruf planen")} onClick={() => card.current?.fling("down")}><CalendarClock className="size-6" /></Button>
        <Button variant="ghost" className={`${round} border-emerald-500 text-emerald-500`} aria-label={t("Interesse / Demo")} onClick={() => card.current?.fling("right")}><Heart className="size-6" /></Button>
      </div>
      <p className="text-center text-[11px] text-muted-foreground">{t("Ergebnisse zählen keinen zusätzlichen Anruf. Automatisches Wählen nach dem Wischen stellen Sie im Menü ein.")}</p>
      <Drawer open={more} onOpenChange={setMore} shouldScaleBackground={false}>
        <DrawerContent className="max-h-[92dvh]">
          <DrawerHeader className="text-left"><DrawerTitle>{lead.name}</DrawerTitle><DrawerDescription>{displayPhone(lead.phone, lead.region) || t("Keine Nummer")} · {lead.address}</DrawerDescription></DrawerHeader>
          <div className="overflow-y-auto px-4 pb-8 space-y-4">
            <div className="flex flex-wrap gap-2 text-sm">
              <Button asChild size="sm"><a href={mrerminBuildUrl(lead, locale, mrRef)} target="_blank" rel="noopener noreferrer"><Globe className="size-4" /> Build with MrErmin</a></Button>
              {lead.email && <Button asChild size="sm" variant="outline"><a href={mailtoUrl(lead, locale)}><Mail className="size-4" /> {t("E-Mail")}</a></Button>}
              {lead.google_maps_uri && <Button asChild size="sm" variant="outline"><a href={lead.google_maps_uri} target="_blank" rel="noopener noreferrer"><MapIcon className="size-4" /> Maps</a></Button>}
              <Button size="sm" variant="outline" onClick={() => downloadVcard(lead)}><Contact className="size-4" /> {t("Kontakt speichern")}</Button>
              <Button size="sm" variant="outline" onClick={() => onEdit(lead)}><Pencil /> {t("Ändern")}</Button>
              <Button size="sm" variant="ghost" className="text-destructive" onClick={() => onDelete(lead)}><Trash2 /> {t("Löschen")}</Button>
            </div>
            <p className="text-xs text-muted-foreground">{t("MrErmin baut die Website im Hintergrund; der Entwurfslink gilt 7 Tage. Zwischen zwei Entwürfen müssen 3 Minuten liegen, pro Stunde sind 5 je Internetanschluss möglich.")}</p>
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,160px)] gap-2">
              <label className="block min-w-0 text-xs text-muted-foreground space-y-1">{t("Kundenantwort")}<textarea aria-label={t("Kundenantwort für {0}", [lead.name])} value={st.customerResponse ?? ""} onChange={(e) => onUpdate(lead.id, { customerResponse: e.target.value }, true)} className="block w-full min-h-16 rounded-md border border-border bg-background p-2 text-sm text-foreground" /></label>
              <label className="block min-w-0 text-xs text-muted-foreground space-y-1">{t("Rückruftermin")}<input aria-label={t("Rückruftermin für {0}", [lead.name])} type="datetime-local" value={st.callbackAt ?? ""} onChange={(e) => onUpdate(lead.id, { callbackAt: e.target.value })} className="block w-full min-w-0 rounded-md border border-border bg-background px-2 py-2 text-xs text-foreground" /></label>
            </div>
            {calls.length > 0 && <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">{t("Anrufverlauf")}:</span> {[...calls].reverse().map((ts) => formatCallTime(ts, locale)).join(" · ")}</p>}
            <CockpitErrorBoundary><Script compact lead={lead} st={st} onChange={(p, d) => onUpdate(lead.id, p, d)} /></CockpitErrorBoundary>
          </div>
        </DrawerContent>
      </Drawer>
    </section>
  );
}
