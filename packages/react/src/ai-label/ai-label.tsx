import { Popover } from "@base-ui/react/popover";
import { Sparkle } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { popupMotion } from "../tooltip/tooltip";
import { aiLabelWords } from "./words";

export interface AiLabelProps {
  /** The visible text. @default "AI" */
  children?: ReactNode;
  /** The popover title. @default "Made with AI" */
  title?: string;
  /** What the AI did and how to check it, in full sentences. */
  explanation: ReactNode;
  /** Extra lines such as the model or the data it used. */
  details?: { label: string; value: ReactNode }[];
  /** Actions under the explanation, such as Revert to Original. */
  actions?: ReactNode;
  /** @default "md" */
  size?: "sm" | "md";
  className?: string;
}

/**
 * Marks content that AI wrote or suggested. Clicking it explains what the AI did, so people
 * know what to check. Uses the Discovery tone and a sparkle, never a gradient.
 */
export function AiLabel({
  children,
  title,
  explanation,
  details,
  actions,
  size = "md",
  className,
}: AiLabelProps): ReactElement {
  const words = useWords("aiLabel", aiLabelWords);
  return (
    <Popover.Root>
      <Popover.Trigger
        className={cn(
          "inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-ai-label border align-middle",
          "border-ai-label-border bg-ai-label-background text-ai-label-text type-label-01 font-semibold",
          "transition-colors duration-fast-01 hover:border-ai-label-icon",
          size === "sm" ? "h-4 px-1" : "h-5 px-1.5",
          className,
        )}
      >
        <Icon icon={Sparkle} size={12} weight="fill" className="text-ai-label-icon" />
        {children ?? words.label}
        <span className="sr-only">{words.about}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} className="z-(--vera-z-popover)">
          <Popover.Popup
            className={cn(
              "w-72 rounded-menu border border-ai-label-popover-border bg-ai-label-popover-background p-4",
              "shadow-overlay outline-none",
              popupMotion,
            )}
          >
            <Popover.Title className="flex items-center gap-1.5 type-heading-compact-01 text-text-primary">
              <Icon icon={Sparkle} size="sm" weight="fill" className="text-ai-label-icon" />
              {title ?? words.title}
            </Popover.Title>
            <Popover.Description
              render={<div />}
              className="mt-1.5 type-body-compact-01 text-text-secondary"
            >
              {explanation}
            </Popover.Description>
            {details && details.length > 0 && (
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t border-border-subtle-01 pt-3 type-helper-01">
                {details.map((d) => (
                  <div key={d.label} className="contents">
                    <dt className="text-text-secondary">{d.label}</dt>
                    <dd className="text-text-primary">{d.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {actions && <div className="mt-3 flex gap-2">{actions}</div>}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
