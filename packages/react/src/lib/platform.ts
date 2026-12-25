import { useSyncExternalStore } from "react";

const subscribe = (): (() => void) => () => {};

function detectApple(): boolean {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = nav.userAgentData?.platform ?? nav.platform ?? "";
  return /mac|iphone|ipad|ipod/i.test(platform);
}

/**
 * True on macOS and iOS, where shortcuts use ⌘ instead of Ctrl. Server rendering and the
 * first paint assume another platform, then update after hydration.
 */
export function useIsApple(): boolean {
  return useSyncExternalStore(subscribe, detectApple, () => false);
}
