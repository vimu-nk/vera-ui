import { isTyping } from "@vera-ui/react/kit";
import { useEffect, useEffectEvent } from "react";
import { type ScannedCode, scanned } from "../lib/reader";

/** Nobody types this fast, and every handheld scanner does. Milliseconds between two letters. */
const FAST = 45;
/** On a busy computer a letter of the scan can come late. After a longer pause it is a new text. */
const LATE = 120;
const SHORTEST = 4;

/** Collects letters as they come, and tells whether a scanner sent them or a person. */
export class Burst {
  #text = "";
  #last = Number.NEGATIVE_INFINITY;
  #late = 0;

  /** Takes in a key. True when it follows the one before it as fast as a scanner types. */
  add(key: string, time: number): boolean {
    const gap = time - this.#last;
    this.#last = time;
    if (gap > LATE) this.clear();
    else if (gap > FAST) this.#late += 1;
    if (key.length === 1) this.#text += key;
    return gap <= FAST;
  }

  /** The code, if most of its letters came fast enough. Then it starts over. */
  take(): string | null {
    const text = this.#text;
    const scan = text.length >= SHORTEST && this.#late <= text.length / 3;
    this.clear();
    return scan ? text : null;
  }

  clear(): void {
    this.#text = "";
    this.#late = 0;
  }
}

export interface HandheldScannerOptions {
  /** @default true */
  enabled?: boolean;
}

/**
 * Listens for a handheld scanner anywhere on the page. Such a scanner is a keyboard that types very
 * fast and ends with Enter, so ordinary typing is left alone, and so is any field that has the
 * cursor: Scan Field listens there itself.
 */
export function useHandheldScanner(
  onScan: (code: ScannedCode) => void,
  { enabled = true }: HandheldScannerOptions = {},
): void {
  const got = useEffectEvent((value: string) => onScan(scanned(value, "handheld")));
  useEffect(() => {
    if (!enabled) return;
    const burst = new Burst();
    const onKey = (event: KeyboardEvent) => {
      if (isTyping(event) || event.ctrlKey || event.metaKey || event.altKey) return;
      const fast = burst.add(event.key, event.timeStamp);
      if (event.key === "Enter" || event.key === "Tab") {
        const code = burst.take();
        if (!code) return;
        // Otherwise Enter would press the button that has the focus.
        event.preventDefault();
        event.stopPropagation();
        got(code);
      } else if (event.key.length === 1 && fast) {
        // From the second letter on it is a scan, so a space must not press a button.
        event.preventDefault();
        event.stopPropagation();
      }
    };
    document.addEventListener("keydown", onKey, { capture: true });
    return () => document.removeEventListener("keydown", onKey, { capture: true });
  }, [enabled]);
}
