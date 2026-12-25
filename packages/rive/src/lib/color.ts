/** Any CSS color, or a Vera color by its name: "interactive", "layer-01". */
export function readColor(
  element: Element,
  color: string,
): [red: number, green: number, blue: number, alpha: number] | null {
  const token = getComputedStyle(element).getPropertyValue(`--color-${color}`).trim();
  const paint = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!paint) return null;
  // Tokens point at other tokens, so the browser works them out on a hidden element.
  const probe = document.createElement("span");
  probe.style.color = token || color;
  if (!probe.style.color) return null;
  probe.style.display = "none";
  element.append(probe);
  const known = getComputedStyle(probe).color;
  probe.remove();
  paint.fillStyle = known;
  paint.fillRect(0, 0, 1, 1);
  const [red = 0, green = 0, blue = 0, alpha = 0] = paint.getImageData(0, 0, 1, 1).data;
  return [red, green, blue, alpha];
}

/** Tells when the theme changes, on the page or on any part around the element. */
export function watchTheme(element: Element, tell: () => void): () => void {
  const watcher = new MutationObserver(tell);
  for (let at: Element | null = element; at; at = at.parentElement)
    if (at === document.documentElement || at.hasAttribute("data-theme"))
      watcher.observe(at, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });
  const system = matchMedia("(prefers-color-scheme: dark)");
  system.addEventListener("change", tell);
  return () => {
    watcher.disconnect();
    system.removeEventListener("change", tell);
  };
}
