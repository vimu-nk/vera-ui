import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { badgeWords } from "./words";

export interface BadgeProps {
  /** The number to show. 0 hides the badge unless `showZero` is set. */
  count?: number;
  /** Larger numbers show as 99+. @default 99 */
  max?: number;
  /** A small dot instead of a number, for "something new". */
  dot?: boolean;
  /** neutral for counts in lists, emphasis for a selected tab, danger for things that need action. @default "neutral" */
  tone?: "neutral" | "emphasis" | "danger";
  /** What the number counts, for screen readers: "unread messages" reads "12 unread messages". */
  label?: string;
  /** Show 0 instead of hiding. */
  showZero?: boolean;
  /** An element to pin the badge to, such as an Icon Button. The badge sits on its top corner. */
  children?: ReactNode;
  className?: string;
}

const TONES = {
  neutral: "bg-badge-background text-badge-text",
  emphasis: "bg-badge-emphasis-background text-badge-emphasis-text",
  danger: "bg-badge-danger-background text-badge-danger-text",
};

/** A count on a nav item, tab or icon, such as 12 unread. Caps at 99+; can be a dot. */
export function Badge({
  count = 0,
  max = 99,
  dot = false,
  tone = "neutral",
  label,
  showZero = false,
  children,
  className,
}: BadgeProps): ReactElement | null {
  const words = useWords("badge", badgeWords);
  const hidden = !dot && count === 0 && !showZero;
  const text = count > max ? `${max}+` : String(count);
  const spoken = dot ? (label ?? words.new) : `${count}${label ? ` ${label}` : ""}`;
  const pinned = children !== undefined;
  const badge = hidden ? null : (
    <span
      data-tone={tone}
      className={cn(
        "inline-flex w-fit shrink-0 items-center justify-center rounded-badge align-middle tabular-nums",
        dot
          ? "size-2 bg-badge-dot"
          : cn("h-4 min-w-4 px-1 type-legal-01 font-semibold", TONES[tone]),
        pinned && "absolute ring-2 ring-badge-ring",
        // Held by its left edge, so a longer number grows outwards and never covers the icon.
        pinned && (dot ? "top-0.5 right-0.5" : "-top-1 left-full -ml-3"),
        // Changes pop slightly, so a new count is noticed.
        "animate-pop reduced-motion:animate-none",
        className,
      )}
      key={dot ? "dot" : text}
    >
      {!dot && <span aria-hidden="true">{text}</span>}
      <span className="sr-only">{spoken}</span>
    </span>
  );
  if (!pinned) return badge;
  return (
    <span className="relative inline-flex w-fit">
      {children}
      {badge}
    </span>
  );
}
