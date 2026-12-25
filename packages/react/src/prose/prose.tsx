import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface ProseProps {
  /** Plain HTML elements: headings, paragraphs, lists, tables, code. */
  children: ReactNode;
  /** `sm` suits a side panel or a card. @default "md" */
  size?: "md" | "sm";
  /** Keeps lines short enough to read well. @default true */
  readable?: boolean;
  className?: string;
}

/**
 * Gives long text its rhythm: announcements, policies, help pages, rendered Markdown. Vera
 * components inside keep their own look.
 */
export function Prose({
  children,
  size = "md",
  readable = true,
  className,
}: ProseProps): ReactElement {
  return (
    <div data-size={size} className={cn("vera-prose", readable && "max-w-[68ch]", className)}>
      {children}
    </div>
  );
}
