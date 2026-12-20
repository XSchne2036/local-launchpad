import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

type PayPalButtons = { render(node: HTMLElement): Promise<void>; close(): Promise<void> };
type PayPalSdk = { Buttons(options: {
  style: { layout: string }; createOrder(): Promise<string>; onApprove(data: { orderID: string }): Promise<void>;
  onCancel(): void; onError(error: unknown): void;
}): PayPalButtons };
declare global { interface Window { paypalLocalLift?: PayPalSdk } }

/** Mounted only after the buyer explicitly opens checkout; never fetch the SDK on cockpit hydration. */
export function PayPalCheckout({ createOrder, approve, cancel, failed }: {
  createOrder(): Promise<string>; approve(id: string): Promise<void>; cancel(): void; failed(): void;
}) {
  const { t, locale } = useI18n();
  const container = useRef<HTMLDivElement>(null);
  const handlers = useRef({ createOrder, approve, cancel, failed });
  const [loading, setLoading] = useState(true);
  useEffect(() => { handlers.current = { createOrder, approve, cancel, failed }; }, [createOrder, approve, cancel, failed]);
  useEffect(() => {
    const clientId = import.meta.env.VITE_LOVABLE_CONNECTOR_PAYPAL_CLIENT_ID;
    if (!clientId) { handlers.current.failed(); return; }
    let disposed = false;
    let buttons: PayPalButtons | undefined;
    const render = async () => {
      if (disposed || !container.current || !window.paypalLocalLift) return;
      try {
        buttons = window.paypalLocalLift.Buttons({ style: { layout: "vertical" },
          createOrder: () => handlers.current.createOrder(), onApprove: ({ orderID }) => handlers.current.approve(orderID),
          onCancel: () => handlers.current.cancel(), onError: () => handlers.current.failed(),
        });
        await buttons.render(container.current);
        if (!disposed) setLoading(false);
      } catch { if (!disposed) handlers.current.failed(); }
    };
    let script = document.querySelector<HTMLScriptElement>("script[data-locallift-paypal]");
    const onLoad = () => { void render(); };
    const onError = () => { if (!disposed) handlers.current.failed(); };
    if (window.paypalLocalLift) void render();
    else {
      if (!script) {
        script = document.createElement("script");
        script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=EUR&intent=capture&components=buttons&locale=${locale === "de" ? "de_DE" : "en_US"}`;
        script.async = true; script.setAttribute("data-namespace", "paypalLocalLift"); script.setAttribute("data-locallift-paypal", "true");
      }
      script.addEventListener("load", onLoad); script.addEventListener("error", onError);
      if (!script.isConnected) document.head.append(script);
    }
    return () => {
      disposed = true; script?.removeEventListener("load", onLoad); script?.removeEventListener("error", onError);
      void buttons?.close().catch(() => {});
      if (!window.paypalLocalLift) script?.remove();
    };
  }, [locale]);
  return <div className="space-y-2 min-w-0">{loading && <p role="status" className="text-sm text-muted-foreground">{t("PayPal wird geladen …")}</p>}<div ref={container} aria-label={t("PayPal-Zahlung")} /></div>;
}