import type { ReactNode } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { type VeraWords, wordsFor } from "./words";

/** The words of one part, in the language of the app. Give it the English of that part. */
export function useWords<Part extends keyof VeraWords>(
  part: Part,
  english: VeraWords[Part],
): VeraWords[Part] {
  return wordsFor(part, english, useFormat());
}

const SLOT = "\uFFFC";
/**
 * A sentence with something drawn in the middle, such as a bold number. The sentence stays one
 * piece, so another language can put the number somewhere else. `className` is for the words
 * around it.
 */
export function withNode(
  write: (slot: string) => string,
  node: ReactNode,
  className?: string,
): ReactNode {
  const [before = "", after = ""] = write(SLOT).split(SLOT);
  if (!className)
    return (
      <>
        {before}
        {node}
        {after}
      </>
    );
  const lead = before.trimEnd();
  const tail = after.trimStart();
  // The spaces stay outside: inside a flex box, one at the edge of a span is lost.
  return (
    <>
      {lead && <span className={className}>{lead}</span>}
      {before.slice(lead.length)}
      {node}
      {after.slice(0, after.length - tail.length)}
      {tail && <span className={className}>{tail}</span>}
    </>
  );
}
