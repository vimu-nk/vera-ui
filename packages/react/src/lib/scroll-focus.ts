/** The browser's own scrollbar, slim, and in view only while people are at the box. */
export const quietScrollbar =
  "[scrollbar-color:transparent_transparent] [scrollbar-width:thin] focus-within:[scrollbar-color:var(--vera-scroll-thumb)_transparent] hover:[scrollbar-color:var(--vera-scroll-thumb)_transparent]";

const CONTROLS = "a[href],button,input,select,textarea,summary,[tabindex]";

/**
 * A ref for a box that scrolls. People without a mouse can reach what is hidden only if the
 * keyboard can get to the box, so it joins the Tab order when it overflows and holds nothing
 * else to press. Otherwise it stays out of the way.
 */
export function scrollFocus(box: HTMLElement | null): (() => void) | undefined {
  if (!box) return;
  const update = () => {
    const overflows =
      /(auto|scroll)/.test(getComputedStyle(box).overflowY) &&
      (box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1);
    if (overflows && !box.querySelector(CONTROLS)) box.tabIndex = 0;
    else box.removeAttribute("tabindex");
  };
  const sizes = new ResizeObserver(update);
  sizes.observe(box);
  for (const child of Array.from(box.children)) sizes.observe(child);
  const content = new MutationObserver(update);
  content.observe(box, { childList: true, subtree: true });
  update();
  return () => {
    sizes.disconnect();
    content.disconnect();
  };
}
