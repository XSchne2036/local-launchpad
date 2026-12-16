import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Mic, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { analyzeDebrief } from "@/lib/debrief.functions";
import { DEBRIEF_STATUSES, MAX_AUDIO_BYTES, MAX_RECORD_SECONDS, MIN_AUDIO_BYTES, localTime, type Debrief } from "@/lib/debrief";
import { STATUSES } from "@/lib/local-workspace";

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read"));
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.readAsDataURL(blob);
  });
}

/** Einsprechen nach dem Anruf: Aufnahme nur auf Tippen, Auswertung nur mit Internet, Übernahme erst nach Bestätigung. */
export function VoiceDebrief({ leadName, onApply }: { leadName: string; onApply: (d: Debrief) => void }) {
  const { t, locale } = useI18n();
  const analyze = useServerFn(analyzeDebrief);
  const [phase, setPhase] = useState<"idle" | "recording" | "busy">("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<Debrief | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const previous = useRef("");
  const release = () => { recorder.current?.stream.getTracks().forEach((track) => track.stop()); recorder.current = null; };
  useEffect(() => release, []);
  useEffect(() => {
    if (phase !== "recording") return;
    if (seconds >= MAX_RECORD_SECONDS) { recorder.current?.stop(); return; }
    const id = setTimeout(() => setSeconds((s) => s + 1), 1000);
    return () => clearTimeout(id);
  }, [phase, seconds]);

  const send = async (blob: Blob) => {
    if (blob.size < MIN_AUDIO_BYTES) { setPhase("idle"); setError("Aufnahme zu kurz. Bitte noch einmal sprechen."); return; }
    if (blob.size > MAX_AUDIO_BYTES) { setPhase("idle"); setError("Aufnahme zu lang. Bitte kürzer zusammenfassen."); return; }
    setPhase("busy");
    try {
      const res = await analyze({ data: { audio: await toBase64(blob), mime: blob.type || "audio/webm", leadName: leadName.slice(0, 200), nowLocal: localTime(new Date()), locale, ...(previous.current ? { previous: previous.current.slice(0, 4000) } : {}) } });
      if (res.ok) setDraft(res.debrief); else setError(res.error);
    } catch { setError("KI derzeit nicht erreichbar. Bitte Notiz tippen."); }
    finally { setPhase("idle"); }
  };

  const start = async (followUp: boolean) => {
    setError("");
    previous.current = followUp ? draft?.transcript ?? "" : "";
    if (!navigator.onLine) { setError("Ohne Internet kann die KI nicht auswerten. Ergebnis bitte wischen und Notiz tippen."); return; }
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) { setError("Dieses Gerät erlaubt hier keine Aufnahme. Bitte Notiz tippen."); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) => MediaRecorder.isTypeSupported(m));
      const rec = new MediaRecorder(stream, { ...(mimeType ? { mimeType } : {}), audioBitsPerSecond: 32000 });
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = () => { const type = rec.mimeType; release(); void send(new Blob(chunks, { type })); };
      recorder.current = rec;
      rec.start();
      setSeconds(0); setPhase("recording");
    } catch { release(); setError("Mikrofon nicht freigegeben. Bitte den Zugriff erlauben oder die Notiz tippen."); }
  };

  const field = "block w-full rounded-md border border-border bg-background px-2 py-2 text-sm text-foreground";
  return (
    <div data-testid="voice-debrief" data-no-swipe className="min-w-0 space-y-2 touch-auto select-text">
      {phase === "recording"
        ? <Button className="w-full min-h-12 h-auto whitespace-normal py-3 bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => recorder.current?.stop()}><Square className="shrink-0" /> {t("Fertig – auswerten ({0}s)", [seconds])}</Button>
        : !draft && <Button variant="secondary" className="w-full min-h-12 h-auto whitespace-normal py-3" disabled={phase === "busy"} onClick={() => void start(false)}><Mic className="shrink-0" /> {phase === "busy" ? t("KI wertet aus …") : t("Gespräch einsprechen – KI trägt ein")}</Button>}
      {error && <p role="alert" className="text-xs text-destructive">{t(error)}</p>}
      {draft && phase !== "recording" && <div role="group" aria-label={t("Vorschlag der KI")} className="max-h-[42dvh] overflow-y-auto overscroll-contain rounded-2xl border border-primary/40 bg-card p-3 space-y-2 break-words">
        <div className="text-xs font-semibold text-muted-foreground">{t("Vorschlag der KI – bitte prüfen")}</div>
        <label className="block text-xs text-muted-foreground space-y-1">{t("Ergebnis")}
          <select aria-label={t("Ergebnis")} value={draft.status} onChange={(e) => setDraft({ ...draft, status: DEBRIEF_STATUSES.find((s) => s === e.target.value) ?? draft.status })} className={field}>
            {DEBRIEF_STATUSES.map((s) => <option key={s} value={s}>{t(STATUSES.find((x) => x.id === s)?.label ?? s)}</option>)}
          </select></label>
        <label className="block text-xs text-muted-foreground space-y-1">{t("Notiz")}
          <textarea aria-label={t("Notiz aus der Aufnahme")} value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} className={`${field} min-h-20`} /></label>
        {draft.customerResponse && <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">{t("Kundenantwort")}:</span> {draft.customerResponse}</p>}
        <label className="block text-xs text-muted-foreground space-y-1">{t("Rückruftermin")}
          <input aria-label={t("Rückruftermin aus der Aufnahme")} type="datetime-local" value={draft.callbackAt} onChange={(e) => setDraft({ ...draft, callbackAt: e.target.value })} className={field} /></label>
        {draft.question && <div className="rounded-xl border border-amber-500/50 bg-amber-500/10 p-2 text-sm space-y-2">
          <p><span className="font-semibold">{t("KI fragt nach:")}</span> {draft.question}</p>
          <Button size="sm" variant="outline" disabled={phase === "busy"} onClick={() => void start(true)}><Mic /> {phase === "busy" ? t("KI wertet aus …") : t("Antwort einsprechen")}</Button>
        </div>}
        <div className="flex flex-wrap gap-2">
          <Button size="sm" disabled={phase === "busy"} onClick={() => { const d = draft; setDraft(null); onApply(d); }}>{t("Übernehmen & weiter")}</Button>
          <Button size="sm" variant="ghost" disabled={phase === "busy"} onClick={() => { setDraft(null); setError(""); }}>{t("Verwerfen")}</Button>
        </div>
      </div>}
    </div>
  );
}
