import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { getSafeLocalStorage } from "@/lib/safe-local-storage";
import { activateLicense } from "@/lib/license.functions";
import { PRO, loadLicense, saveLicense, type License } from "@/lib/license";
import { capturePayPalOrder, createPayPalOrder } from "@/lib/paypal.functions";
import { loadPendingPayment, PAYMENT_KEY, type PendingPayment } from "@/lib/paypal";
import { PayPalCheckout } from "./paypal-checkout";
import { ProLicense } from "./pro-license";

/** PayPal starts on click. Existing manual codes remain supported. */
export function ProPanel({ onUnlocked }: { onUnlocked: (license: License) => void }) {
  const { t } = useI18n();
  const activate = useServerFn(activateLicense);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [checkout, setCheckout] = useState(false);
  const [pending, setPending] = useState<PendingPayment | null>(null);
  const pendingRef = useRef<PendingPayment | null>(null);
  const requestId = useRef("");
  const [notice, setNotice] = useState("");
  const [unlocked, setUnlocked] = useState<License | null>(null);
  const create = useServerFn(createPayPalOrder);
  const capture = useServerFn(capturePayPalOrder);
  const createMutation = useMutation({ mutationFn: create });
  const captureMutation = useMutation({ mutationFn: capture });
  useEffect(() => {
    const storage = getSafeLocalStorage();
    setUnlocked(loadLicense(storage));
    const payment = loadPendingPayment(storage);
    pendingRef.current = payment; setPending(payment);
    requestId.current = payment?.requestId ?? "";
  }, []);
  const unlock = (license: License) => {
    const storage = getSafeLocalStorage();
    saveLicense(storage, license); storage.setItem(PAYMENT_KEY, "null");
    pendingRef.current = null; setPending(null); setCheckout(false); setUnlocked(license);
    onUnlocked(license);
    if (!storage.isPersistent()) setNotice("Lokaler Speicher nicht verfügbar. Bitte Lizenz herunterladen, bevor Sie diese Seite schließen.");
  };
  const createOrder = async () => {
    setError(""); setNotice("");
    if (pendingRef.current) return pendingRef.current.orderId;
    requestId.current ||= crypto.randomUUID();
    const result = await createMutation.mutateAsync({ data: { requestId: requestId.current } });
    if (!result.ok) { setError(result.error); throw new Error(result.error); }
    pendingRef.current = result.payment; setPending(result.payment);
    getSafeLocalStorage().setItem(PAYMENT_KEY, JSON.stringify(result.payment));
    return result.payment.orderId;
  };
  const approve = async (id: string) => {
    const payment = pendingRef.current;
    if (!payment || payment.orderId !== id) { setError("Die Zahlungsbestätigung ist ungültig."); return; }
    setBusy(true); setError("");
    try {
      const result = await captureMutation.mutateAsync({ data: payment });
      if (result.ok) unlock(result.license); else setError(result.error);
    } catch { setError("Zahlungsstatus konnte nicht geprüft werden. Bitte vorhandene Zahlung erneut prüfen, nicht nochmals bezahlen."); }
    finally { setBusy(false); }
  };
  const submit = async () => {
    setBusy(true); setError("");
    try {
      const result = await activate({ data: { email, code } });
      if (!result.ok) { setError(result.error); return; }
      unlock({ email: email.trim().toLowerCase(), code });
    } catch {
      setError("Freischaltung nicht erreichbar. Bitte mit Internetverbindung erneut versuchen.");
    } finally { setBusy(false); }
  };
  const field = "block w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground";
  return (
    <section aria-label={t("LocalLift Pro")} className="mx-auto max-w-md rounded-3xl border border-primary/40 bg-card p-5 space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold flex items-center gap-2"><Lock className="size-4 shrink-0" /> {t("Power-Dialer für eigene Leads ist Pro")}</h2>
        <p className="text-3xl font-bold">{PRO.price} € <span className="text-sm font-normal text-muted-foreground">{t("einmalig · kein Abo")}</span></p>
        <p className="text-xs text-muted-foreground">{t("Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.")}</p>
      </div>
      {unlocked ? <>
        <p role="status" className="text-sm text-primary">{t("Zahlung oder Code bestätigt. Der Power-Dialer ist freigeschaltet.")}</p>
        <ProLicense license={unlocked} />
      </> : <>
        <p className="text-sm">{t("Nach bestätigter PayPal-Zahlung wird der Power-Dialer automatisch freigeschaltet. Ihre PayPal-E-Mail-Adresse und Ihr Code erscheinen direkt hier und bleiben im Menü einsehbar.")}</p>
        {!checkout && <Button className="w-full" disabled={busy} onClick={() => { setError(""); setCheckout(true); }}>{t("Mit PayPal bezahlen")}</Button>}
        {checkout && <PayPalCheckout createOrder={createOrder} approve={approve}
          cancel={() => { setCheckout(false); setNotice("PayPal-Fenster geschlossen. Eine Freischaltung erfolgt erst nach bestätigter Zahlung."); }}
          failed={() => { setCheckout(false); setError((previous) => previous || "PayPal konnte nicht geöffnet werden. Bitte erneut versuchen."); }} />}
        {pending && <div className="space-y-2 border border-border rounded-lg p-3">
          <p className="text-xs text-muted-foreground">{t("Eine PayPal-Bestellung ist vorhanden. Falls Sie schon bezahlt haben, prüfen Sie diese zuerst – bitte nicht nochmals bezahlen.")}</p>
          <Button variant="outline" disabled={busy} className="w-full h-auto min-h-11 whitespace-normal" onClick={() => void approve(pending.orderId)}>{busy ? t("Prüfe …") : t("Vorhandene Zahlung prüfen")}</Button>
          {!checkout && <Button variant="ghost" disabled={busy} className="w-full" onClick={() => setCheckout(true)}>{t("PayPal-Bestellung fortsetzen")}</Button>}
        </div>}
        {busy && <p role="status" className="text-sm">{t("Prüfe …")}</p>}
        <details className="text-sm border-t border-border pt-3"><summary className="cursor-pointer font-medium">{t("Schon einen Freischaltcode? E-Mail-Adresse und Code eingeben.")}</summary>
          <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
            <label className="block text-xs text-muted-foreground space-y-1">{t("E-Mail-Adresse der Zahlung")}<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} /></label>
            <label className="block text-xs text-muted-foreground space-y-1">{t("Freischaltcode")}<input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="XXXX-XXXX-XXXX" autoCapitalize="characters" className={field} /></label>
            <Button type="submit" variant="outline" className="w-full" disabled={busy || !email.trim() || !code.trim()}>{busy ? t("Prüfe …") : t("Freischalten")}</Button>
          </form>
        </details>
      </>}
      {error && <p role="alert" className="text-sm text-destructive">{t(error)}</p>}
      {notice && <p role="status" className="text-sm text-muted-foreground">{t(notice)}</p>}
      <p className="text-xs text-muted-foreground">{t("Die Freischaltung braucht einmal Internet und gilt danach auch offline auf diesem Gerät. Liste, Suche und Pipeline bleiben kostenlos.")}</p>
    </section>
  );
}
