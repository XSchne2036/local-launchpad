import { useEffect, useState } from "react";
import { MRERMIN_EVENT, loadMrErminAccount, type MrErminAccount } from "./mrermin-connect";
import { getSafeLocalStorage } from "./safe-local-storage";

/** Verbundenes MrErmin-Konto dieses Geräts; erst nach dem Laden der Seite gelesen. */
export function useMrErminAccount(): MrErminAccount | null {
  const [account, setAccount] = useState<MrErminAccount | null>(null);
  useEffect(() => {
    const read = () => setAccount(loadMrErminAccount(getSafeLocalStorage()));
    read();
    window.addEventListener(MRERMIN_EVENT, read);
    window.addEventListener("storage", read);
    return () => { window.removeEventListener(MRERMIN_EVENT, read); window.removeEventListener("storage", read); };
  }, []);
  return account;
}
/** Persönlicher Empfehlungscode; undefined lässt den fest eingestellten Code der Installation gelten. */
export const useMrErminRef = (): string | undefined => useMrErminAccount()?.code;
