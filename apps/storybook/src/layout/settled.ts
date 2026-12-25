import { expect, waitFor } from "storybook/test";

export { wait } from "./wait";

/** Waits until nothing on the page is moving any more. */
export const settled = () => waitFor(() => expect(running()).toHaveLength(0), { timeout: 3000 });

/** What still moves, leaving out what never stops, such as a pulse. */
const running = () =>
  document
    .getAnimations()
    .filter(
      (each) =>
        each.playState === "running" &&
        each.effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY,
    );
