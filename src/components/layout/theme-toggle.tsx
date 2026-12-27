"use client";
import { useLayoutEffect, useSyncExternalStore } from "react";

import {
  THEME_EVENT,
  THEME_KEY,
  applyTheme,
  readThemePref,
  setThemePref,
  type ThemePref,
} from "@/lib/theme";

const order: ThemePref[] = ["system", "light", "dark"];
const labels: Record<ThemePref, string> = { system: "système", light: "clair", dark: "sombre" };

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => e.key === THEME_KEY && onChange();
  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

// Server can't know the preference: render "system", then the client snapshot takes over.
const usePref = () => useSyncExternalStore(subscribe, readThemePref, () => "system" as const);

export function ThemeToggle() {
  const pref = usePref();
  const next = order[(order.indexOf(pref) + 1) % order.length];
  return (
    <button
      type="button"
      className="btn btn-quiet size-10 px-0 text-muted hover:text-foreground"
      onClick={() => setThemePref(next)}
      aria-label={`Thème ${labels[pref]}. Passer au thème ${labels[next]}`}
      title={`Thème ${labels[pref]}`}
    >
      <ThemeIcon pref={pref} />
    </button>
  );
}

// Les trois choix côte à côte, dans le menu du compte
export function ThemePicker() {
  const pref = usePref();
  return (
    <span role="group" aria-label="Thème" className="flex gap-1">
      {order.map((t) => (
        <button
          key={t}
          type="button"
          aria-pressed={pref === t}
          aria-label={`Thème ${labels[t]}`}
          title={`Thème ${labels[t]}`}
          className="btn btn-quiet size-9 px-0 text-muted aria-pressed:border-(--accent) aria-pressed:text-foreground"
          onClick={() => setThemePref(t)}
        >
          <ThemeIcon pref={t} />
        </button>
      ))}
    </span>
  );
}

// In dev, React Strict Mode remounts <html> and wipes the attribute set by the inline
// script; re-apply before paint. No-op in production (same value).
export function ThemeSync() {
  useLayoutEffect(() => applyTheme(), []);
  return null;
}

function ThemeIcon({ pref }: { pref: ThemePref }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (pref === "light") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    );
  }
  if (pref === "dark") {
    return (
      <svg {...common}>
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}
