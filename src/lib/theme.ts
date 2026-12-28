// Theme preference lives in localStorage (per device). <html data-theme> holds the
// *resolved* theme ("light" | "dark"); "system" follows prefers-color-scheme.

export type ThemePref = "light" | "dark" | "system";

export const THEME_KEY = "theme";
export const THEME_EVENT = "themechange";

export function readThemePref(): ThemePref {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system"; // storage blocked (privacy mode, sandboxed iframe…)
  }
}

export function applyTheme(pref: ThemePref = readThemePref()) {
  const dark =
    pref === "dark" || (pref === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

export function setThemePref(pref: ThemePref) {
  try {
    if (pref === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, pref);
  } catch {
    // storage blocked: the choice lasts until the page is left
  }
  applyTheme(pref);
  window.dispatchEvent(new Event(THEME_EVENT));
}

// Same logic as applyTheme, inlined in <head> so it runs before first paint (no flash).
// It also keeps following the OS in "system" mode and syncs other tabs.
// If you add a CSP later, allow this script by hash ('sha256-...').
export const themeScript = `(function(){try{var d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)");function a(){var p=null;try{p=localStorage.getItem("${THEME_KEY}")}catch(e){}d.dataset.theme=p==="dark"||(p!=="light"&&m.matches)?"dark":"light"}a();m.addEventListener("change",a);addEventListener("storage",function(e){if(e.key==="${THEME_KEY}")a()})}catch(e){}})()`;
