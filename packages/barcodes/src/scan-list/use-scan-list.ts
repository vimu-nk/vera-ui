import { useWords } from "@vera-ui/react/kit";
import { useEffectEvent, useMemo, useRef, useState } from "react";
import { sameCode } from "../lib/gs1";
import type { ScannedCode } from "../lib/reader";
import type { ScanVerdict } from "../lib/verdict";
import { useHandheldScanner } from "../scan-field/handheld";
import { scanListWords } from "../words";

export interface ScanItem {
  id: string;
  /** What is printed on it. The same product in another kind of code matches as well. */
  code: string;
  /** In Title Case: "Drill Bits, 10 Pieces". */
  name: string;
  /** A second, quieter line: "Shelf B-14". */
  note?: string;
  /** How many should be there. @default 1 */
  quantity?: number;
}

/** What was found so far. Save it as it is, and people can go on later. */
export interface ScanCount {
  /** How many of each item, by its `id`. */
  counts: Readonly<Record<string, number>>;
  /** Codes that are not on the list, and how many of each. */
  extras: Readonly<Record<string, number>>;
}

export const nothingScanned: ScanCount = { counts: {}, extras: {} };

export interface ScanListOptions {
  items: readonly ScanItem[];
  value?: ScanCount;
  defaultValue?: ScanCount;
  onValueChange?: (value: ScanCount) => void;
  /** Listens for a handheld scanner anywhere on the page. @default true */
  handheld?: boolean;
}

interface LastScan extends ScanVerdict {
  /** A new number for each scan. */
  id: number;
  /** The item or the extra code that it was. */
  row: string | null;
  before: ScanCount | null;
}

export interface ScanListState {
  /** The list that you gave it. */
  items: readonly ScanItem[];
  /** The count so far. Save it to go on later. */
  value: ScanCount;
  /** Pieces in all. */
  expected: number;
  /** Pieces found, without the ones that are too many. */
  found: number;
  /** Items that are not complete, with how many are missing. */
  missing: readonly { item: ScanItem; count: number }[];
  /** Pieces that should not be here: too many of an item, or not on the list. */
  surplus: number;
  /** Everything is here, and nothing too many. */
  complete: boolean;
  /** The last scan and its answer. */
  last: LastScan | null;
  /** Give it to Code Scanner as `onScan`. */
  scan: (code: ScannedCode) => ScanVerdict;
  /** Corrects a count by hand. */
  setCount: (id: string, count: number) => void;
  /** Takes out something that isn't on the list. */
  removeExtra: (code: string) => void;
  /** Replaces the whole count, for example with `nothingScanned` to start over. */
  setValue: (value: ScanCount) => void;
  /** Takes back the last scan, when it counted. */
  undo: (() => void) | null;
}

const without = <T>(record: Readonly<Record<string, T>>, key: string): Record<string, T> => {
  const { [key]: _, ...rest } = record;
  return rest;
};

/**
 * Keeps score while people check things against a list. One scan is one piece. A piece that is
 * already complete, or not on the list, is said at once.
 */
export function useScanList({
  items,
  value,
  defaultValue = nothingScanned,
  onValueChange,
  handheld = true,
}: ScanListOptions): ScanListState {
  const words = useWords("scanList", scanListWords);
  const [own, setOwn] = useState(defaultValue);
  const [last, setLast] = useState<LastScan | null>(null);
  const shown = value ?? own;
  // Two scans can come faster than the page redraws.
  const now = useRef(shown);
  now.current = shown;

  const write = (next: ScanCount) => {
    now.current = next;
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  };

  const scan = (code: ScannedCode): ScanVerdict => {
    const before = now.current;
    const say = (verdict: ScanVerdict, row: string | null, counted: boolean) => {
      setLast((old) => ({
        ...verdict,
        row,
        before: counted ? before : null,
        id: (old?.id ?? 0) + 1,
      }));
      return verdict;
    };
    const matches = items.filter((item) => sameCode(item.code, code.value));
    // The same product may stand on the list twice. Fill the first one that has room.
    const item =
      matches.find((each) => (before.counts[each.id] ?? 0) < (each.quantity ?? 1)) ?? matches[0];
    if (!item) {
      const count = (before.extras[code.value] ?? 0) + 1;
      write({ ...before, extras: { ...before.extras, [code.value]: count } });
      return say({ tone: "bad", message: words.codeNotOnList(code.value) }, code.value, true);
    }
    const quantity = item.quantity ?? 1;
    const count = before.counts[item.id] ?? 0;
    if (count >= quantity)
      return say(
        {
          tone: "warn",
          message:
            quantity === 1
              ? words.alreadyScanned(item.name)
              : words.alreadyComplete(item.name, quantity),
        },
        item.id,
        false,
      );
    write({ ...before, counts: { ...before.counts, [item.id]: count + 1 } });
    return say(
      {
        tone: "good",
        message: quantity === 1 ? item.name : words.counted(item.name, count + 1, quantity),
      },
      item.id,
      true,
    );
  };
  useHandheldScanner(useEffectEvent(scan), { enabled: handheld });

  const sums = useMemo(() => {
    let expected = 0;
    let found = 0;
    let surplus = Object.values(shown.extras).reduce((sum, each) => sum + each, 0);
    const missing: { item: ScanItem; count: number }[] = [];
    for (const item of items) {
      const quantity = item.quantity ?? 1;
      const count = shown.counts[item.id] ?? 0;
      expected += quantity;
      found += Math.min(count, quantity);
      surplus += Math.max(0, count - quantity);
      if (count < quantity) missing.push({ item, count: quantity - count });
    }
    return { expected, found, surplus, missing, complete: missing.length === 0 && surplus === 0 };
  }, [items, shown]);

  return {
    ...sums,
    items,
    value: shown,
    last,
    scan,
    setCount: (id, count) => {
      setLast(null);
      write({ ...now.current, counts: { ...now.current.counts, [id]: Math.max(0, count) } });
    },
    removeExtra: (code) => {
      setLast(null);
      write({ ...now.current, extras: without(now.current.extras, code) });
    },
    setValue: (next) => {
      setLast(null);
      write(next);
    },
    undo: last?.before
      ? () => {
          write(last.before as ScanCount);
          setLast(null);
        }
      : null,
  };
}
