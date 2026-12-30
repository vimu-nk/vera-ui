import { expect } from "storybook/test";

/** The middle of an element, or of the first line of a text in it. */
export function middleOf(place: Element, text?: string): { x: number; y: number } {
  let box = place.getBoundingClientRect();
  if (text !== undefined) {
    const walker = document.createTreeWalker(place, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node && !node.textContent?.includes(text)) node = walker.nextNode();
    if (!node) throw new Error(`"${text}" is not there`);
    const range = document.createRange();
    range.selectNodeContents(node);
    box = range.getClientRects()[0] as DOMRect;
  }
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

/** An icon stands in the middle of the first line of the text beside it. */
export async function expectBeside(icon: Element, place: Element, text: string): Promise<void> {
  await expect(Math.abs(middleOf(icon).y - middleOf(place, text).y)).toBeLessThanOrEqual(0.75);
}
