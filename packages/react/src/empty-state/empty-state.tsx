import {
  CheckCircle,
  FolderSimplePlus,
  LockSimple,
  MagnifyingGlass,
  WarningCircle,
} from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { emptyStateWords } from "./words";

export type EmptyStateKind = "first-use" | "no-results" | "all-done" | "no-access" | "error";

const KINDS: Record<
  EmptyStateKind,
  {
    icon: IconComponent;
    color: string;
    title: keyof typeof emptyStateWords;
    text?: keyof typeof emptyStateWords;
  }
> = {
  "first-use": {
    icon: FolderSimplePlus,
    color: "text-empty-state-icon",
    title: "firstUse",
  },
  "no-results": {
    icon: MagnifyingGlass,
    color: "text-empty-state-icon",
    title: "noResults",
    text: "noResultsText",
  },
  "all-done": {
    icon: CheckCircle,
    color: "text-empty-state-success",
    title: "allDone",
    text: "allDoneText",
  },
  "no-access": {
    icon: LockSimple,
    color: "text-empty-state-icon",
    title: "noAccess",
    text: "noAccessText",
  },
  error: {
    icon: WarningCircle,
    color: "text-empty-state-danger",
    title: "error",
    text: "errorText",
  },
};

export interface EmptyStateProps {
  /** Which kind of empty. Picks the icon and default words. @default "first-use" */
  kind?: EmptyStateKind;
  /** In Title Case: "No Employees Yet". Defaults to words for the kind. */
  title?: string;
  /** One or two sentences: why it is empty and what to do. */
  children?: ReactNode;
  /** The next step, such as an Add Employee button or a Clear Filters link. */
  actions?: ReactNode;
  /** Replaces the kind's icon. */
  icon?: IconComponent;
  /** Replaces the icon plate with your own picture or animation. */
  illustration?: ReactNode;
  /** sm inside a table or card, md in a panel, lg for a whole page. @default "md" */
  size?: "sm" | "md" | "lg";
  /** @default 2 */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

const PLATE = { sm: "size-12", md: "size-16", lg: "size-20" };
const ICON = { sm: 20, md: 24, lg: 32 } as const;

/**
 * The icon in a plate framed by four corner marks, like a camera's viewfinder: Vera's mark
 * for "nothing in view". The corners are drawn, never an illustration library's art.
 */
export function Plate({
  icon,
  color,
  size = "md",
}: {
  icon: IconComponent;
  color?: string;
  size?: "sm" | "md" | "lg";
}): ReactElement {
  return (
    <span className={cn("relative inline-flex shrink-0 items-center justify-center", PLATE[size])}>
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="absolute inset-0 size-full fill-none stroke-border-strong-01"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="M2 14V6a4 4 0 0 1 4-4h8M50 2h8a4 4 0 0 1 4 4v8M62 50v8a4 4 0 0 1-4 4h-8M14 62H6a4 4 0 0 1-4-4v-8" />
      </svg>
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-empty-state border border-empty-state-plate-border bg-empty-state-plate",
          "size-[70%]",
        )}
      >
        <Icon icon={icon} size={ICON[size]} className={color ?? "text-empty-state-icon"} />
      </span>
    </span>
  );
}

/** What to show when there is nothing to show: first use, no results, all done, no access. */
export function EmptyState({
  kind = "first-use",
  title,
  children,
  actions,
  icon,
  illustration,
  size = "md",
  headingLevel = 2,
  className,
}: EmptyStateProps): ReactElement {
  const words = useWords("emptyState", emptyStateWords);
  const look = KINDS[kind];
  const Heading = `h${headingLevel}` as const;
  const text = children ?? (look.text && words[look.text]);
  return (
    <div
      data-kind={kind}
      className={cn(
        "mx-auto flex max-w-md flex-col items-center px-4 text-center",
        size === "sm" ? "gap-2 py-6" : size === "md" ? "gap-3 py-10" : "gap-4 py-16",
        className,
      )}
    >
      {illustration ?? <Plate icon={icon ?? look.icon} color={look.color} size={size} />}
      <div className="flex flex-col gap-1">
        <Heading
          className={cn(
            "text-empty-state-title",
            size === "lg"
              ? "type-heading-03"
              : size === "md"
                ? "type-heading-02"
                : "type-heading-compact-01",
          )}
        >
          {title ?? words[look.title]}
        </Heading>
        {text && (
          <div
            className={cn(
              "text-empty-state-text",
              size === "sm" ? "type-body-compact-01" : "type-body-01",
            )}
          >
            {text}
          </div>
        )}
      </div>
      {actions && (
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">{actions}</div>
      )}
    </div>
  );
}
