/** The part of the page that scrolls an element, or null for the window. */
export function scrollParent(element: HTMLElement | null): HTMLElement | null {
  for (let el = element?.parentElement ?? null; el; el = el.parentElement) {
    if (el === document.body || el === document.documentElement) return null;
    if (/(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight) {
      return el;
    }
  }
  return null;
}
