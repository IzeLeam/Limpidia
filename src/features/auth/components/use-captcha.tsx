"use client";
import { useCallback, useEffect, useRef, useState } from "react";

// Cloudflare Turnstile, verified server-side by Better Auth's captcha plugin (lib/auth.ts).
// Each token works once: call reset() after every request that sent it.
type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

function loadScript() {
  return new Promise<void>((resolve, reject) => {
    if (window.turnstile) return resolve();
    let script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = SCRIPT_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () => {
      script.remove(); // sinon la page suivante attendrait un script déjà en échec
      reject(new Error("Turnstile failed to load"));
    });
  });
}

// siteKey "" = captcha disabled: ready right away, no header sent
export function useCaptcha(siteKey: string) {
  const ref = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [token, setToken] = useState("");
  const [blocked, setBloque] = useState(false);

  useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !ref.current || !window.turnstile) return;
        widgetId.current = window.turnstile.render(ref.current, {
          sitekey: siteKey,
          theme: document.documentElement.dataset.theme,
          size: ref.current.offsetWidth < 300 ? "compact" : "flexible", // le format normal exige 300px
          callback: (t: string) => setToken(t),
          "expired-callback": () => setToken(""),
          "error-callback": () => setToken(""),
        });
      })
      .catch(() => !cancelled && setBloque(true));
    return () => {
      cancelled = true;
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [siteKey]);

  const reset = useCallback(() => {
    setToken("");
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }, []);

  return {
    widget: !siteKey ? null : blocked ? (
      <p role="alert" className="text-sm text-danger">
        Le contrôle anti-robot ne se charge pas. Autorisez challenges.cloudflare.com dans votre
        bloqueur de publicités, puis rechargez la page.
      </p>
    ) : (
      <div ref={ref} className="min-h-[65px]" />
    ),
    ready: !siteKey || !!token,
    fetchOptions: siteKey ? { headers: { "x-captcha-response": token } } : undefined,
    reset,
  };
}
