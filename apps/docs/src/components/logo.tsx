import type { ReactElement } from "react";

/** Three rising bars: Vera's mark, in the reader's own brand color. */
export function Logo(): ReactElement {
  return (
    <span aria-hidden="true" className="flex h-4 items-end gap-0.5">
      <span className="h-2 w-[3px] bg-icon-interactive" />
      <span className="h-3 w-[3px] bg-icon-interactive" />
      <span className="h-4 w-[3px] bg-icon-interactive" />
    </span>
  );
}
