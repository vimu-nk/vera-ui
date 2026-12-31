import { useSyncExternalStore } from "react";
import { brandCss, isHex, VERA_BLUE } from "./brand";
import type { PersonaId } from "./personas";
import { isRegion, type RegionId } from "./regions";

/** How this reader wants the website to look. Kept in their browser. */
export interface Look {
  theme: "system" | "light" | "dark";
  density: "default" | "compact";
  motion: "full" | "reduced";
  brand: string;
  /** Whose way of writing money, numbers and dates. */
  region: RegionId;
  units: "metric" | "imperial";
  /** Whose eyes to read the website with: a persona, or nobody in particular. */
  reader: PersonaId | null;
}

export const USUAL: Look = {
  theme: "system",
  density: "default",
  motion: "full",
  brand: VERA_BLUE,
  region: "us",
  units: "metric",
  reader: null,
};
const KEY = "vera-docs-look";
/** Vera's blue until 0.6. Browsers that kept it as the usual color get the calmer one. */
const OLD_BLUE = "#294FB7";

/**
 * Runs before the first paint, so a dark page never flashes white. It is text because it goes into
 * the page's head as a script.
 */
export const EARLY_SCRIPT = `(()=>{let l={};try{l=JSON.parse(localStorage.getItem("${KEY}")||"{}")}catch{}const r=document.documentElement;r.dataset.theme=l.theme==="dark"||l.theme!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";r.dataset.density=l.density==="compact"?"compact":"default";if(l.motion==="reduced")r.dataset.motion="reduced";if(l.css){const s=document.createElement("style");s.id="vera-brand";s.textContent=l.css;document.head.append(s)}})()`;

interface State extends Look {
  /** What the theme comes to right now. */
  dark: boolean;
}

const FIRST: State = { ...USUAL, dark: false };
let state = FIRST;
const listeners = new Set<() => void>();

function read(): Look {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Look>;
    const own = saved.brand && isHex(saved.brand) && saved.brand !== OLD_BLUE;
    const brand = own ? (saved.brand as string) : VERA_BLUE;
    const region = isRegion(saved.region) ? saved.region : USUAL.region;
    return { ...USUAL, ...saved, brand, region };
  } catch {
    return USUAL;
  }
}

function show(look: State): void {
  const root = document.documentElement;
  root.dataset.theme = look.dark ? "dark" : "light";
  root.dataset.density = look.density;
  root.dataset.motion = look.motion;
  const css = look.brand === VERA_BLUE ? "" : brandCss(look.brand);
  let sheet = document.getElementById("vera-brand");
  if (!sheet && css) {
    sheet = document.createElement("style");
    sheet.id = "vera-brand";
  }
  if (sheet) {
    sheet.textContent = css;
    // Last in the head, so it wins over the tokens.
    document.head.append(sheet);
  }
}

function set(look: Look): void {
  const { theme, density, motion, brand, region, units, reader } = look;
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = theme === "dark" || (theme === "system" && systemDark);
  state = { theme, density, motion, brand, region, units, reader, dark };
  show(state);
  for (const listener of listeners) listener();
}

function change(part: Partial<Look>): void {
  set({ ...state, ...part });
  const { dark: _, ...look } = state;
  const css = look.brand === VERA_BLUE ? "" : brandCss(look.brand);
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...look, css }));
  } catch {
    // Private windows may not keep anything. The look then lasts until the page closes.
  }
}

if (typeof window !== "undefined") {
  set(read());
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", () => set({ ...state }));
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/**
 * The look right now, and how to change it. The first render in the browser uses the same values as
 * the built page, and the reader's own come right after it, so React finds what it expects.
 */
export function useLook(): State & { change: typeof change } {
  const look = useSyncExternalStore(
    subscribe,
    () => state,
    () => FIRST,
  );
  return { ...look, change };
}
