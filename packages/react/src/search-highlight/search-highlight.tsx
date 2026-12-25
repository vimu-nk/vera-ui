import { Fragment, type ReactElement, useMemo } from "react";

export interface SearchHighlightProps {
  /** The text to show. */
  text: string;
  /** What people searched for. Every word is marked, wherever it appears. */
  query: string | undefined;
  className?: string;
}

const plain = (char: string) => char.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Where each word appears, joined up where they touch or overlap. */
export function findMatches(text: string, query: string): [start: number, end: number][] {
  const words = query.trim().split(/\s+/).filter(Boolean).map(plain);
  if (words.length === 0) return [];
  // One entry for each character on screen, so "Parker" also finds "Pärker" in the right place.
  let folded = "";
  const at: number[] = [];
  let index = 0;
  for (const char of text) {
    const simple = plain(char);
    for (let i = 0; i < simple.length; i += 1) at.push(index);
    folded += simple;
    index += char.length;
  }
  at.push(text.length);
  const found: [number, number][] = [];
  for (const word of words) {
    for (let from = folded.indexOf(word); from >= 0; from = folded.indexOf(word, from + 1))
      found.push([at[from] ?? 0, at[from + word.length] ?? text.length]);
  }
  found.sort((a, b) => a[0] - b[0]);
  const joined: [number, number][] = [];
  for (const [start, end] of found) {
    const last = joined.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else joined.push([start, end]);
  }
  return joined;
}

/**
 * Marks the words people searched for inside a piece of text, so they see why a result is there.
 * It ignores capitals and accents. The words stay plain text for screen readers.
 */
export function SearchHighlight({ text, query, className }: SearchHighlightProps): ReactElement {
  const matches = useMemo(() => findMatches(text, query ?? ""), [text, query]);
  let from = 0;
  return (
    <span className={className}>
      {matches.map(([start, end]) => {
        const before = text.slice(from, start);
        from = end;
        return (
          <Fragment key={start}>
            {before}
            <mark className="rounded-[2px] bg-match-background text-match-text">
              {text.slice(start, end)}
            </mark>
          </Fragment>
        );
      })}
      {text.slice(from)}
    </span>
  );
}
