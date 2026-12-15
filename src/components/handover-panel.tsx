import { useEffect, useState } from "react";
import qrcode from "qrcode-generator";
import { KeyRound, Send, Unlink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { getSafeLocalStorage } from "@/lib/safe-local-storage";
import { ensureOwnKey, fingerprint, ownKey, pairedKey, pairingLink, parsePairing, savePairing, sealHandover } from "@/lib/handover";

type Note = { text: string; ok: boolean };

/** Kopplung und Übergabe laufen nur auf dem Gerät und nur auf Tippen; nichts wird an LocalLift gesendet. */
export function HandoverPanel({ getWorkspace }: { getWorkspace: () => unknown }) {
  const { t } = useI18n();
  const [peer, setPeer] = useState<{ key: string; code: string } | null>(null);
  const [incoming, setIncoming] = useState<{ key: string; code: string } | null>(null);
  const [own, setOwn] = useState<{ link: string; code: string; qr: string } | null>(null);
  const [hasOwn, setHasOwn] = useState(false);
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState<Note | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const storage = getSafeLocalStorage();
      setHasOwn(ownKey(storage) !== null);
      const saved = pairedKey(storage);
      if (saved) { const code = await fingerprint(saved); if (alive) setPeer({ key: saved, code }); }
      if (!window.location.hash.startsWith("#pair=")) return;
      const key = await parsePairing(window.location.hash);
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      if (!alive) return;
      setOpen(true);
      if (!key) { setNote({ text: "Kopplungs-Link ungültig. Bitte den Link der Firma vollständig einfügen.", ok: false }); return; }
      setIncoming({ key, code: await fingerprint(key) });
    })().catch(() => { if (alive) setNote({ text: "Verschlüsselung auf diesem Gerät nicht verfügbar.", ok: false }); });
    return () => { alive = false; };
  }, []);

  const offer = async (text: string) => {
    try {
      const key = await parsePairing(text);
      if (!key) { setNote({ text: "Kopplungs-Link ungültig. Bitte den Link der Firma vollständig einfügen.", ok: false }); return; }
      setIncoming({ key, code: await fingerprint(key) }); setNote(null);
    } catch { setNote({ text: "Verschlüsselung auf diesem Gerät nicht verfügbar.", ok: false }); }
  };
  const accept = () => {
    if (!incoming) return;
    const storage = getSafeLocalStorage();
    savePairing(storage, incoming.key);
    setPeer(incoming); setIncoming(null); setDraft("");
    setNote(storage.isPersistent() ? { text: "Gekoppelt. Übergaben kann jetzt nur das Gerät der Firma öffnen.", ok: true } : { text: "Gekoppelt, aber nur bis zum Schließen: Dieser Browser speichert nichts dauerhaft.", ok: false });
  };
  const unpair = () => { savePairing(getSafeLocalStorage(), null); setPeer(null); setNote({ text: "Kopplung gelöst.", ok: true }); };
  const send = async () => {
    if (!peer) return;
    try {
      const content = JSON.stringify(await sealHandover(getWorkspace(), peer.key));
      const name = `locallift-uebergabe-${new Date().toISOString().slice(0, 10)}.json`;
      const file = new File([content], name, { type: "application/json" });
      if (typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
        setNote({ text: "Verschlüsselte Übergabe geteilt.", ok: true });
        return;
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file); a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      setNote({ text: "Verschlüsselte Übergabe heruntergeladen. Senden Sie die Datei jetzt an die Firma, z. B. per WhatsApp oder E-Mail.", ok: true });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setNote({ text: "Übergabe nicht erstellt. Bitte erneut versuchen.", ok: false });
    }
  };
  const showOwn = async () => {
    try {
      const storage = getSafeLocalStorage();
      const key = await ensureOwnKey(storage);
      const link = pairingLink(window.location.origin, key);
      const qr = qrcode(0, "M"); qr.addData(link); qr.make();
      setOwn({ link, code: await fingerprint(key), qr: qr.createDataURL(5, 10) });
      setHasOwn(true);
      setNote(storage.isPersistent() ? null : { text: "Dieser Browser speichert nichts dauerhaft. Der Empfangsschlüssel geht beim Schließen verloren.", ok: false });
    } catch { setNote({ text: "Verschlüsselung auf diesem Gerät nicht verfügbar.", ok: false }); }
  };
  const copy = async () => {
    if (!own) return;
    try { await navigator.clipboard.writeText(own.link); setNote({ text: "Kopplungs-Link kopiert.", ok: true }); }
    catch { setNote({ text: "Kopieren nicht möglich. Bitte den Link markieren und kopieren.", ok: false }); }
  };

  return (
    <details className="border-y border-border py-4" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="text-sm font-semibold flex items-center gap-2 cursor-pointer"><KeyRound className="size-4 text-primary" /> {t("Verschlüsselte Übergabe an die Firma")}</summary>
      <div className="mt-3 space-y-4 text-sm">
        <p className="text-xs text-muted-foreground">{t("Die Firma erstellt einmal einen Kopplungs-Code. Danach verschlüsselt der Agent seine Leads und Ergebnisse so, dass nur das Gerät der Firma sie öffnen kann – ohne Passwort. LocalLift speichert und überträgt die Datei nicht; Sie senden sie selbst.")}</p>

        <section aria-label={t("Ich bin Agent")} className="space-y-2">
          <h3 className="font-semibold">{t("Ich bin Agent")}</h3>
          {incoming && <div role="group" aria-label={t("Kopplung bestätigen")} className="rounded-lg border border-primary/50 bg-primary/5 p-3 space-y-2">
            <p>{t("Mit dieser Firma koppeln? Prüfcode:")} <strong data-testid="incoming-code" className="font-mono">{incoming.code}</strong></p>
            <p className="text-xs text-muted-foreground">{t("Vergleichen Sie den Prüfcode mit der Anzeige auf dem Gerät der Firma. Stimmt er nicht überein, brechen Sie ab.")}</p>
            <div className="flex flex-wrap gap-2"><Button size="sm" onClick={accept}>{t("Koppeln")}</Button><Button size="sm" variant="ghost" onClick={() => setIncoming(null)}>{t("Abbrechen")}</Button></div>
          </div>}
          {!incoming && peer && <div className="space-y-2">
            <p>{t("Gekoppelt mit der Firma · Prüfcode:")} <strong data-testid="peer-code" className="font-mono">{peer.code}</strong></p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => void send()}><Send /> {t("Ergebnisse übergeben")}</Button>
              <Button size="sm" variant="ghost" onClick={unpair}><Unlink /> {t("Kopplung lösen")}</Button>
            </div>
          </div>}
          {!incoming && !peer && <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); void offer(draft); }}>
            <input aria-label={t("Kopplungs-Link der Firma")} placeholder={t("Kopplungs-Link der Firma einfügen")} value={draft} onChange={(e) => setDraft(e.target.value)} className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm" />
            <Button type="submit" size="sm" disabled={!draft.trim()}>{t("Prüfen")}</Button>
          </form>}
        </section>

        <section aria-label={t("Ich bin die Firma")} className="space-y-2">
          <h3 className="font-semibold">{t("Ich bin die Firma")}</h3>
          {!own && <Button size="sm" variant="outline" onClick={() => void showOwn()}>{hasOwn ? t("Kopplungs-Code anzeigen") : t("Kopplungs-Code erstellen")}</Button>}
          {own && <div className="space-y-2">
            <img src={own.qr} alt={t("QR-Code zum Koppeln")} width={220} height={220} className="rounded-lg bg-white" />
            <p>{t("Prüfcode:")} <strong data-testid="own-code" className="font-mono">{own.code}</strong></p>
            <div className="flex flex-wrap gap-2">
              <input readOnly aria-label={t("Kopplungs-Link")} value={own.link} onFocus={(e) => e.currentTarget.select()} className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-xs" />
              <Button size="sm" variant="outline" onClick={() => void copy()}>{t("Link kopieren")}</Button>
            </div>
            <p className="text-xs text-muted-foreground">{t("Der Agent scannt den QR-Code mit dem Handy oder fügt den Link bei sich ein. Erhaltene Übergaben öffnen Sie hier über „Daten importieren“. Der Empfangsschlüssel liegt nur in diesem Browser: Wird dessen Speicher gelöscht, lassen sich frühere Übergaben nicht mehr öffnen.")}</p>
          </div>}
        </section>
        {note && <p role={note.ok ? "status" : "alert"} className={note.ok ? "text-primary" : "text-destructive"}>{t(note.text)}</p>}
      </div>
    </details>
  );
}
