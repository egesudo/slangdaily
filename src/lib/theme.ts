export type ThemePref = "system" | "light" | "dark";

export const THEME_STORAGE_KEY = "sd-theme";

export function resolveTheme(
  pref: ThemePref,
  systemPrefersDark: boolean,
): "light" | "dark" {
  if (pref === "light" || pref === "dark") return pref;
  return systemPrefersDark ? "dark" : "light";
}

/** Runs inline in <head> before first paint to avoid a theme flash. */
export const THEME_INIT_SCRIPT = `(function(){try{var p=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});var d=window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=(p==="light"||p==="dark")?p:(d?"dark":"light");}catch(e){document.documentElement.dataset.theme="light";}})();`;

export function applyTheme(pref: ThemePref): void {
  try {
    if (pref === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch {
    // storage unavailable: still apply for this session
  }
  const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = resolveTheme(pref, dark);
}
