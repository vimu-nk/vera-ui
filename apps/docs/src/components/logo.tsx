import type { ReactElement } from "react";

/**
 * Vera's mark: a V from two strokes that fit against each other. The right one is a part of its
 * own, in the reader's own brand color.
 */
export function Logo(): ReactElement {
  return (
    <svg
      aria-hidden="true"
      viewBox="2 2 28 28"
      strokeWidth="2.5"
      strokeLinejoin="round"
      className="size-5 shrink-0"
    >
      <path className="fill-current stroke-current" d="M3.2 4h6.6l7.9 17.2-3.1 6.8h-1.2z" />
      <path
        className="fill-icon-interactive stroke-icon-interactive"
        d="M28.8 4h-6.1l-3.5 8 3.3 7.2z"
      />
    </svg>
  );
}
