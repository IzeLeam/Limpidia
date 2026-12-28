"use client";
import { type ReactNode, useLayoutEffect, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import {
  THEME_EVENT,
  THEME_KEY,
  applyTheme,
  readThemePref,
  setThemePref,
  type ThemePref,
} from "@/lib/theme";

const THEMES: ThemePref[] = ["system", "light", "dark"];
const LABELS: Record<ThemePref, string> = { system: "système", light: "clair", dark: "sombre" };

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => event.key === THEME_KEY && onChange();
  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

// Server can't know the preference: render "system", then the client snapshot takes over.
const useThemePref = () => useSyncExternalStore(subscribe, readThemePref, () => "system" as const);

/** Goes from one theme to the next. */
export function ThemeToggle() {
  const pref = useThemePref();
  const next = THEMES[(THEMES.indexOf(pref) + 1) % THEMES.length];
  return (
    <Button
      type="button"
      variant="quiet"
      className="size-10 px-0 text-muted hover:text-foreground"
      onClick={() => setThemePref(next)}
      aria-label={`Thème ${LABELS[pref]}. Passer au thème ${LABELS[next]}`}
      title={`Thème ${LABELS[pref]}`}
    >
      <ThemeIcon pref={pref} />
    </Button>
  );
}

/** The three choices side by side, in the account menu. */
export function ThemePicker() {
  const pref = useThemePref();
  return (
    <span role="group" aria-label="Thème" className="flex gap-1">
      {THEMES.map((theme) => (
        <Button
          key={theme}
          type="button"
          variant="quiet"
          aria-pressed={pref === theme}
          aria-label={`Thème ${LABELS[theme]}`}
          title={`Thème ${LABELS[theme]}`}
          className="size-9 px-0 text-muted aria-pressed:border-copper aria-pressed:text-foreground"
          onClick={() => setThemePref(theme)}
        >
          <ThemeIcon pref={theme} />
        </Button>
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

const ICONS: Record<ThemePref, ReactNode> = {
  system: (
    <>
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </>
  ),
  light: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </>
  ),
  dark: <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />,
};

function ThemeIcon({ pref }: { pref: ThemePref }) {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {ICONS[pref]}
    </svg>
  );
}
