// Forward "title flight": the tapped term morphs into the detail page's h1 through the View
// Transitions API. Progressive enhancement only; every failure path falls back to a plain push.

export const FLIGHT_NAME = "expr-title";
const TIMEOUT_MS = 1000;

const state = { active: false, release: null as null | (() => void) };

/** True while a flight runs, so RouteTransition skips its own CSS motion for that navigation. */
export function isFlightActive(): boolean {
  return state.active;
}

/** Called by the detail page once its h1 has mounted; lets the view transition capture the new state. */
export function signalDetailReady(): void {
  state.release?.();
}

function canFly(): boolean {
  return (
    typeof document !== "undefined" &&
    typeof document.startViewTransition === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function named(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>(`[style*="view-transition-name"]`)];
}

function clearNames() {
  for (const el of named()) el.style.removeProperty("view-transition-name");
}

/**
 * Starts the flight for a tapped link. Returns false when the caller should let the browser/Link
 * navigate normally (unsupported, reduced motion, modified click, no term element).
 * `push` is the App Router navigation; it is always called exactly once.
 */
export function flyTitle(link: HTMLElement, push: () => void): boolean {
  if (!canFly() || state.active) return false;
  const term = link.querySelector<HTMLElement>("[data-flight-term]");
  if (!term) return false;

  let pushed = false;
  const go = () => {
    if (pushed) return;
    pushed = true;
    push();
  };
  const done = () => {
    state.active = false;
    state.release = null;
    clearNames();
  };

  try {
    // Exactly one element may carry the name (e.g. the old detail h1 when tapping a related row).
    clearNames();
    document
      .querySelectorAll<HTMLElement>(".vt-title")
      .forEach((h) => h.style.setProperty("view-transition-name", "none"));
    term.style.setProperty("view-transition-name", FLIGHT_NAME);
    state.active = true;
    const vt = document.startViewTransition(
      () =>
        new Promise<void>((resolve) => {
          const finish = () => {
            clearTimeout(timer);
            state.release = null;
            resolve();
          };
          state.release = finish;
          const timer = setTimeout(finish, TIMEOUT_MS);
          try {
            go();
          } catch {
            finish();
          }
        }),
    );
    void vt.finished.then(done, done);
  } catch {
    done();
    go();
  }
  return true;
}
