import { Popover, PopoverContent, PopoverTrigger, PreviewCard } from "@vera-ui/react";
import { cn } from "@vera-ui/react/kit";
import type { ReactElement, ReactNode } from "react";
import type { Mention } from "../lib/rich-text";

export const mentionLook = cn(
  "rounded-[4px] bg-interactive-subtle px-[0.25em] py-[0.05em] font-medium text-link-text no-underline",
  "[box-decoration-break:clone] transition-colors duration-fast-02",
);

const press = cn(
  "cursor-pointer hover:bg-interactive-subtle-hover",
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
);

export interface MentionChipProps {
  /** Who or what is named. */
  mention: Mention;
  /** What people see when they point at it: who it is, what the record says. */
  details?: ReactNode;
  /** It names the reader, so it stands out. */
  mine?: boolean;
}

/** A name in a text. It is a link when it has an address, and a button when it only has details. */
export function MentionChip({ mention, details, mine = false }: MentionChipProps): ReactElement {
  const words = `${mention.trigger}${mention.label}`;
  const look = cn(
    mentionLook,
    mine && "bg-interactive text-text-on-color hover:bg-interactive-hover",
  );
  const named = mine ? <span className="sr-only"> (you)</span> : null;
  if (mention.href) {
    const link = (
      <a href={mention.href} className={cn(look, press)}>
        {words}
        {named}
      </a>
    );
    return details ? <PreviewCard content={details}>{link}</PreviewCard> : link;
  }
  if (details)
    return (
      <Popover>
        <PopoverTrigger
          openOnHover
          delay={400}
          render={
            <button
              type="button"
              className={cn(
                look,
                press,
                "inline [font-family:inherit] [font-size:inherit] [line-height:inherit]",
              )}
            />
          }
        >
          {words}
          {named}
        </PopoverTrigger>
        <PopoverContent aria-label={mention.label} align="start">
          {details}
        </PopoverContent>
      </Popover>
    );
  return (
    <span className={look}>
      {words}
      {named}
    </span>
  );
}
