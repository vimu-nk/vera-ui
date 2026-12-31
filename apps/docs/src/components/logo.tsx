import type { ReactElement } from "react";

/**
 * Vera's mark: three parts that fit into one square, and the gaps between them draw a V.
 * The middle has the reader's own brand color.
 */
export function Logo(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" className="size-5 shrink-0">
      <path className="fill-current" d="M0 0h3.4l9.2 28H0zM28 0h-3.4l-9.2 28H28z" />
      <path className="fill-icon-interactive" d="M6.6 0h14.8L14 22.5z" />
    </svg>
  );
}
