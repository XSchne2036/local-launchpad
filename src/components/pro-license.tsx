import { useState } from "react";
import { Copy, Download, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { formatLicenseCode, type License } from "@/lib/license";

export function ProLicense({ license }: { license: License }) {
  const { t } = useI18n();
  const [message, setMessage] = useState("");
  const code = formatLicenseCode(license.code);
  const text = `LocalLift Pro\n${license.email}\n${code}\nhttps://locallift.mrermin.de/admin?view=dialer`;
  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "LocalLift-Pro-Lizenz.txt"; link.click(); URL.revokeObjectURL(url);
  };
  return <section aria-label={t("Pro-Lizenz")} className="rounded-xl border border-primary/40 bg-primary/5 p-4 space-y-3 min-w-0">
    <h2 className="font-semibold flex items-center gap-2"><Lock className="size-4 shrink-0" />{t("Pro-Lizenz")}</h2>
    <p className="text-sm">{t("Power-Dialer freigeschaltet")}</p>
    <dl className="text-sm space-y-2"><div><dt className="text-muted-foreground">{t("E-Mail-Adresse der Zahlung")}</dt><dd className="break-all" data-testid="pro-license-email">{license.email}</dd></div>
      <div><dt className="text-muted-foreground">{t("Freischaltcode")}</dt><dd className="font-mono font-semibold break-all" data-testid="pro-license-code">{code}</dd></div></dl>
    <div className="grid gap-2 sm:grid-cols-2">
      <Button variant="outline" className="h-auto min-h-11 whitespace-normal" onClick={() => { void navigator.clipboard.writeText(text).then(() => setMessage("Kopiert")).catch(() => setMessage("Kopieren nicht möglich. Bitte Lizenz herunterladen.")); }}><Copy />{t("Lizenz kopieren")}</Button>
      <Button variant="outline" className="h-auto min-h-11 whitespace-normal" onClick={download}><Download />{t("Lizenz herunterladen")}</Button>
    </div>
    {message && <p role="status" className="text-xs">{t(message)}</p>}
    <p className="text-xs text-muted-foreground">{t("Auf diesem Gerät können Sie Ihre Lizenz jederzeit im Menü ansehen. Laden Sie eine Kopie für ein Zweitgerät oder zum Schutz vor gelöschten Browserdaten herunter.")}</p>
  </section>;
}