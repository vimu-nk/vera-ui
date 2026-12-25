import { ArrowsOutLineHorizontal, Prohibit, Warning } from "@phosphor-icons/react";
import type { ReactElement } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";

/** What is wrong with a place, in the same few words beside a drag, a form and a bar. */
export function PlaceProblem({
  words,
  blocked,
  quiet,
  className,
}: {
  words: readonly string[];
  blocked?: boolean;
  /** Only tells what happens, nothing is wrong. */
  quiet?: boolean;
  className?: string;
}): ReactElement {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-event px-2 py-1 type-label-01 font-medium",
        quiet
          ? "bg-schedule-slot text-schedule-text"
          : "bg-schedule-clash-background text-schedule-clash-text",
        className,
      )}
    >
      <Icon
        icon={quiet ? ArrowsOutLineHorizontal : blocked ? Prohibit : Warning}
        size="sm"
        weight="fill"
        className="shrink-0"
      />
      {words.join(". ")}
    </span>
  );
}
