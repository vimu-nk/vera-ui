import type { ReactNode } from "react";

/** Marks where `query` appears in `text`. */
export function highlight(text: string, query: string | undefined, className: string): ReactNode {
  const wanted = query?.trim().toLowerCase();
  if (!wanted) return text;
  const at = text.toLowerCase().indexOf(wanted);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className={className}>{text.slice(at, at + wanted.length)}</mark>
      {text.slice(at + wanted.length)}
    </>
  );
}
