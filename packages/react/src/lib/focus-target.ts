/**
 * Moves the keyboard to a part of the page that is not a control, such as the content after a
 * Skip Link, so Tab carries on from there. No outline: it is a place, not something to press.
 */
export function focusTarget(element: HTMLElement): void {
  if (!element.hasAttribute("tabindex")) {
    element.setAttribute("tabindex", "-1");
    element.style.outline = "none";
  }
  element.focus({ preventScroll: true });
}
