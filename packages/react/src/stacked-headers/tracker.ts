import { prefersReducedMotion } from "../lib/motion";
import { scrollerOf } from "../lib/scroller";

/** One header as it is on the page right now. */
export interface Place {
  header: HTMLElement;
  /** Where its section starts and ends, in the window, whatever the header is doing. */
  start: number;
  end: number;
  depth: number;
}

/** The sections of one stack, not those of a stack inside it, and none that are folded away. */
export function placesIn(root: HTMLElement): Place[] {
  return [...root.querySelectorAll<HTMLElement>("[data-stack-header]")]
    .filter((header) => header.closest("[data-stack]") === root && header.offsetParent !== null)
    .map((header) => {
      const body = header.nextElementSibling as HTMLElement;
      const box = body.getBoundingClientRect();
      return {
        header,
        start: box.top - header.offsetHeight,
        end: box.bottom,
        depth: Number(header.dataset.stackHeader),
      };
    });
}

/** Tells each header its place among the ones beside it, which decides where it comes to rest. */
export function arrange(root: HTMLElement) {
  const top = placesIn(root).filter((place) => place.depth === 0);
  root.style.setProperty("--stack-n", String(top.length));
  top.forEach(({ header }, i) => {
    header.parentElement?.style.setProperty("--stack-i", String(i));
  });
}

const set = (el: HTMLElement, name: string, on: boolean) => {
  if (on !== name in el.dataset) {
    if (on) el.dataset[name] = "";
    else delete el.dataset[name];
  }
};

const rested = (bar: HTMLElement) => (bar.firstElementChild ?? bar).getBoundingClientRect().bottom;

/**
 * Marks which headers are held in view, which are tucked under the next one, and which section
 * is being read. It writes to the page directly, so scrolling never waits for React.
 * Returns the headers of the section being read, from the outside in.
 */
export function mark(root: HTMLElement, mode: string): HTMLElement[] {
  const places = placesIn(root);
  const scroller = scrollerOf(root);
  const page = scroller ?? document.documentElement;
  const top = scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0;
  const bar = root.querySelector<HTMLElement>(":scope > [data-stack-bar]");
  const room = page.scrollHeight - page.clientHeight;
  const atEnd = room > 0 && page.scrollTop >= room - 1;
  const edge = (header: HTMLElement) =>
    mode === "path"
      ? top + (Number.parseFloat(getComputedStyle(bar ?? root).top) || 0)
      : top + (Number.parseFloat(getComputedStyle(header).top) || 0);

  const path: Place[] = [];
  for (const place of places) {
    const { header, start, end, depth } = place;
    const rest = edge(header);
    const above = start < rest - 1;
    const below = mode === "ends" && header.getBoundingClientRect().top < start - 1;
    if (mode !== "path") {
      // A header whose section has gone by is being pushed out, unless the stack keeps them all.
      const keeps = depth === 0 && mode !== "nested";
      header.dataset.held = above && (keeps || end > rest) ? "top" : below ? "bottom" : "";
    }
    // The slim line only names a header once it is out of sight.
    if (start <= (mode === "path" ? rest - 4 : rest + 1) && end > rest + 1) {
      path.length = depth;
      path[depth] = place;
    }
  }
  const reading = path.filter(Boolean);
  const last = reading.at(-1)?.header;
  const front = places.filter((p) => p.depth === 0);
  const now = front.findIndex((p) => p.header === reading[0]?.header);
  for (const { header, start, end, depth } of places) {
    const on = header === last;
    set(header, "reading", on);
    set(
      header,
      "within",
      reading.some((p) => p.header === header),
    );
    if (depth === 0 && (mode === "pile" || mode === "ends")) {
      const i = front.findIndex((p) => p.header === header);
      const next = front[i + 1]?.header;
      // Covered by the header after it, which has come to rest a slot further down.
      const covered =
        next !== undefined &&
        next.getBoundingClientRect().top < header.getBoundingClientRect().bottom - 2;
      set(header, "tucked", covered);
      set(header, "passed", now >= 0 && i < now);
    }
    if (on || bar) {
      // How much has gone under the header. At the end of the page there is nothing left to read.
      const height = Math.max(1, end - start - header.offsetHeight);
      const from = bar ? rested(bar) : header.getBoundingClientRect().bottom;
      const read = atEnd ? 1 : (from - (start + header.offsetHeight)) / height;
      const value = String(Math.round(Math.min(1, Math.max(0, read)) * 1000) / 1000);
      if (on) (bar ?? header).style.setProperty("--stack-read", value);
    }
  }
  return reading.map((place) => place.header);
}

/** Scrolls so that a section starts right under the headers that stay above it. */
export function goTo(header: HTMLElement, instant = false) {
  const root = header.closest<HTMLElement>("[data-stack]");
  if (!root) return;
  const place = placesIn(root).find((each) => each.header === header);
  if (!place) return;
  const scroller = scrollerOf(root);
  const top = scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0;
  const bar = root.querySelector<HTMLElement>(":scope > [data-stack-bar]");
  const rest = bar
    ? (Number.parseFloat(getComputedStyle(bar).top) || 0) +
      ((bar.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0)
    : Number.parseFloat(getComputedStyle(header).top) || 0;
  (scroller ?? window).scrollBy({
    top: place.start - top - rest,
    behavior: instant || prefersReducedMotion(root) ? "instant" : "smooth",
  });
}
