import { expect } from "storybook/test";

/** A checkbox, circle or switch stands in the middle of the first line of its label. */
export async function expectInLine(control: HTMLElement, text: HTMLElement): Promise<void> {
  const mark = control.getBoundingClientRect();
  const line = Number.parseFloat(getComputedStyle(text).lineHeight);
  const middle = text.getBoundingClientRect().top + line / 2;
  // Before the repair it was a whole pixel off.
  await expect(Math.abs(mark.top + mark.height / 2 - middle)).toBeLessThan(0.75);
}
