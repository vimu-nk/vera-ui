/**
 * Tells screen readers what changed, with nothing on screen: "3 rows deleted",
 * "Filters cleared". Two hidden live regions are added to the page on first use.
 */
export type Politeness = "polite" | "assertive";

const regions: Partial<Record<Politeness, HTMLElement>> = {};

function region(politeness: Politeness): HTMLElement {
  const existing = regions[politeness];
  if (existing?.isConnected) return existing;
  const el = document.createElement("div");
  el.setAttribute("aria-live", politeness);
  el.setAttribute("aria-atomic", "true");
  el.setAttribute("role", politeness === "assertive" ? "alert" : "status");
  el.dataset.veraAnnouncer = politeness;
  Object.assign(el.style, {
    position: "absolute",
    width: "1px",
    height: "1px",
    margin: "-1px",
    padding: "0",
    overflow: "hidden",
    clip: "rect(0 0 0 0)",
    whiteSpace: "nowrap",
    border: "0",
  });
  document.body.append(el);
  regions[politeness] = el;
  return el;
}

/**
 * Announce a message. Use "assertive" only for errors that stop the person; it interrupts.
 * Repeating the same words announces them again.
 */
export function announce(message: string, politeness: Politeness = "polite"): void {
  if (typeof document === "undefined") return;
  const el = region(politeness);
  el.textContent = "";
  // A short pause lets screen readers notice the change, even for the same words twice.
  window.setTimeout(() => {
    el.textContent = message;
  }, 100);
}

/** Empties the live regions, for example between tests. */
export function clearAnnouncements(): void {
  for (const el of Object.values(regions)) if (el) el.textContent = "";
}
