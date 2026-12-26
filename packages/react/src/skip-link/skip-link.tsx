import type { ComponentProps, ReactElement } from "react";
import { cn } from "../lib/cn";
import { focusTarget } from "../lib/focus-target";
import { useWords } from "../lib/use-words";
import { skipLinkWords } from "./words";

export interface SkipLinkProps extends ComponentProps<"a"> {
  /** The part of the page to jump to, for example "#main". That element needs the `id`. @default "#main" */
  href?: string;
}

/**
 * The first thing Tab reaches on a page: it jumps past the header and navigation to the
 * content. It stays out of sight until then. The App Header has one built in.
 */
export function SkipLink({
  href = "#main",
  children,
  className,
  onClick,
  ...rest
}: SkipLinkProps): ReactElement {
  const words = useWords("skipLink", skipLinkWords);
  return (
    <a
      {...rest}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const target = document.getElementById(href.slice(1));
        if (!target) return;
        event.preventDefault();
        focusTarget(target);
        target.scrollIntoView();
      }}
      className={cn(
        "fixed start-2 top-2 z-(--vera-z-tooltip) flex h-control-md items-center rounded-control border-2 border-skip-link-border",
        "bg-skip-link-background px-3 type-body-compact-01 font-medium text-skip-link-text no-underline shadow-overlay outline-none",
        "transition-[translate] duration-fast-02 ease-productive-enter reduced-motion:transition-none",
        "not-focus:-translate-y-16 not-focus:pointer-events-none",
        className,
      )}
    >
      {children ?? words.skip}
    </a>
  );
}
