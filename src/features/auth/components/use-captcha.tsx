"use client";
import { type RefObject, useCallback, useEffect, useRef, useState } from "react";

import { FormError } from "@/components/ui/form-field";

type Turnstile = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

/** Set by the script once it has loaded. */
const getTurnstile = () => (window as Window & { turnstile?: Turnstile }).turnstile;

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** Turnstile's normal format needs this much room. */
const NORMAL_WIDTH_PX = 300;

/**
 * Cloudflare Turnstile, verified on the server by Better Auth's captcha plugin (features/auth/auth.ts).
 * Each token works once: call `reset` after every request that sent it.
 * An empty `siteKey` means no captcha: ready right away, no header sent.
 */
export function useCaptcha(siteKey: string) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [token, setToken] = useState("");
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        const turnstile = getTurnstile();
        if (cancelled || !container.current || !turnstile) return;
        widgetId.current = turnstile.render(container.current, {
          sitekey: siteKey,
          theme: document.documentElement.dataset.theme,
          size: container.current.offsetWidth < NORMAL_WIDTH_PX ? "compact" : "flexible",
          callback: (newToken: string) => setToken(newToken),
          "expired-callback": () => setToken(""),
          "error-callback": () => setToken(""),
        });
      })
      .catch(() => !cancelled && setBlocked(true));
    return () => {
      cancelled = true;
      if (widgetId.current) getTurnstile()?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [siteKey]);

  const reset = useCallback(() => {
    setToken("");
    if (widgetId.current) getTurnstile()?.reset(widgetId.current);
  }, []);

  return {
    widget: siteKey ? <CaptchaWidget container={container} blocked={blocked} /> : null,
    ready: !siteKey || !!token,
    fetchOptions: siteKey ? { headers: { "x-captcha-response": token } } : undefined,
    reset,
  };
}

function CaptchaWidget({
  container,
  blocked,
}: {
  container: RefObject<HTMLDivElement | null>;
  blocked: boolean;
}) {
  if (!blocked) return <div ref={container} className="min-h-[65px]" />;
  return (
    <FormError>
      Le contrôle anti-robot ne se charge pas. Autorisez challenges.cloudflare.com dans votre
      bloqueur de publicités, puis rechargez la page.
    </FormError>
  );
}

function loadScript() {
  return new Promise<void>((resolve, reject) => {
    if (getTurnstile()) return resolve();
    let script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_URL}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = SCRIPT_URL;
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () => {
      script.remove(); // or the next page would wait for a script that already failed
      reject(new Error("Turnstile failed to load"));
    });
  });
}
