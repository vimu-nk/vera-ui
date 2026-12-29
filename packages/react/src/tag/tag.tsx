import { X } from "@phosphor-icons/react";
import type { MouseEvent, ReactElement, ReactNode } from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { tagWords } from "./words";

/** The ten accent colors a Tag can take. Color names a category; it never means good or bad. */
export type TagColor =
  "gray" | "blue" | "teal" | "green" | "lime" | "yellow" | "orange" | "red" | "magenta" | "purple";

const COLORS: Record<TagColor, string> = {
  gray: "bg-chip-gray-background text-chip-gray-text border-chip-gray-border",
  blue: "bg-chip-blue-background text-chip-blue-text border-chip-blue-border",
  teal: "bg-chip-teal-background text-chip-teal-text border-chip-teal-border",
  green: "bg-chip-green-background text-chip-green-text border-chip-green-border",
  lime: "bg-chip-lime-background text-chip-lime-text border-chip-lime-border",
  yellow: "bg-chip-yellow-background text-chip-yellow-text border-chip-yellow-border",
  orange: "bg-chip-orange-background text-chip-orange-text border-chip-orange-border",
  red: "bg-chip-red-background text-chip-red-text border-chip-red-border",
  magenta: "bg-chip-magenta-background text-chip-magenta-text border-chip-magenta-border",
  purple: "bg-chip-purple-background text-chip-purple-text border-chip-purple-border",
};

/** Picks a steady color for a tag from its text, so "Finance" is the same color everywhere. */
export function tagColorFor(text: string): TagColor {
  const order: TagColor[] = [
    "blue",
    "teal",
    "purple",
    "orange",
    "magenta",
    "green",
    "lime",
    "yellow",
    "red",
    "gray",
  ];
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return order[hash % order.length] as TagColor;
}

export interface TagProps {
  /** The category, in Title Case: Night Shift, Finance, Grade 10. */
  children: ReactNode;
  /** Only to tell categories apart. It never means good or bad. @default "gray" */
  color?: TagColor;
  /** An optional icon before the text. */
  icon?: IconComponent;
  /** Makes the tag a button, for example to filter by it. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Makes the tag a link, for example to the category's page. */
  href?: string;
  /** Shows a ✕ that removes the tag. */
  onRemove?: () => void;
  /** Screen reader name of the ✕. @default "Remove <text>" */
  removeLabel?: string;
  /** Pressed state, for tags used as filters. */
  selected?: boolean;
  /** @default "md" */
  size?: "sm" | "md";
  className?: string;
}

/**
 * A label for a category, such as Night Shift or Finance. It can be a button (filter), a link,
 * or removable. Same shape as the chips in Tag Input and Combobox, in ten accent colors.
 */
export function Tag({
  children,
  color = "gray",
  icon,
  onClick,
  href,
  onRemove,
  removeLabel,
  selected,
  size = "md",
  className,
}: TagProps): ReactElement {
  const words = useWords("tag", tagWords);
  const text = typeof children === "string" ? children : "";
  const box = cn(
    "inline-flex w-fit max-w-full shrink-0 items-center gap-1 rounded-chip border align-middle whitespace-nowrap",
    "type-label-01 font-medium",
    size === "sm" ? "h-5 px-1.5" : "h-6 px-2",
    COLORS[color],
    selected && "ring-2 ring-focus ring-offset-1 ring-offset-background",
    className,
  );
  const inner = (
    <>
      {icon && <Icon icon={icon} size={12} weight="bold" />}
      <span className="truncate">{children}</span>
    </>
  );
  const hover =
    "cursor-pointer transition-[filter] duration-fast-01 hover:brightness-95 dark:hover:brightness-125";
  const main = href ? (
    <a
      href={href}
      className={cn("inline-flex min-w-0 items-center gap-1 no-underline text-inherit", hover)}
    >
      {inner}
    </a>
  ) : onClick ? (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn("inline-flex min-w-0 items-center gap-1 text-inherit", hover)}
    >
      {inner}
    </button>
  ) : (
    inner
  );
  return (
    <span className={box} data-color={color}>
      {main}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel ?? words.remove(text)}
          className="-mr-1 inline-flex size-4 cursor-pointer items-center justify-center rounded-chip opacity-70 hover:bg-chip-remove-hover hover:opacity-100"
        >
          <Icon icon={X} size={10} weight="bold" />
        </button>
      )}
    </span>
  );
}
