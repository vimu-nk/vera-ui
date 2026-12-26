import { ArrowClockwise, CheckCircle, Info, Warning, XCircle } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useEffect, useState } from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { Spinner } from "../lib/spinner";
import { useWords } from "../lib/use-words";
import { inlineMessageWords } from "./words";

export type InlineMessageState = "saving" | "saved" | "info" | "warning" | "error";

const LOOK: Record<Exclude<InlineMessageState, "saving">, [IconComponent, string]> = {
  saved: [CheckCircle, "text-message-success-icon"],
  info: [Info, "text-message-info-icon"],
  warning: [Warning, "text-message-warning-icon"],
  error: [XCircle, "text-message-danger-icon"],
};

export interface InlineMessageProps {
  /** saving shows a spinner; saved fades after a few seconds; error offers Retry. */
  state: InlineMessageState;
  /** Short words, such as "Saved 2 min ago" or "3 rows need fixing". */
  children?: ReactNode;
  /** Shows a Retry button when state is error. */
  onRetry?: () => void;
  /** @default "Retry" */
  retryLabel?: string;
  /** Milliseconds before a saved message fades away; 0 keeps it. @default 4000 */
  fadeAfter?: number;
  className?: string;
}

/**
 * A short result next to the control that caused it: Saving…, then Saved, or Couldn't save
 * with Retry. Screen readers hear each change.
 */
export function InlineMessage({
  state,
  children,
  onRetry,
  retryLabel,
  fadeAfter = 4000,
  className,
}: InlineMessageProps): ReactElement {
  const words = useWords("inlineMessage", inlineMessageWords);
  const [faded, setFaded] = useState(false);
  useEffect(() => {
    setFaded(false);
    if (state !== "saved" || fadeAfter <= 0) return;
    const timer = setTimeout(() => setFaded(true), fadeAfter);
    return () => clearTimeout(timer);
  }, [state, fadeAfter]);

  const text = children ?? (state === "info" || state === "warning" ? "" : words[state]);
  return (
    <span
      role={state === "error" ? "alert" : "status"}
      data-state={state}
      className={cn(
        "inline-flex items-center gap-1.5 type-body-compact-01 text-text-secondary",
        "transition-opacity duration-moderate-02",
        faded && "opacity-0",
        state === "error" && "text-message-danger-text",
        className,
      )}
    >
      <span key={state} className="inline-flex animate-pop reduced-motion:animate-none">
        {state === "saving" ? (
          <Spinner className="size-icon-sm text-loading-spinner" />
        ) : (
          <Icon icon={LOOK[state][0]} size="sm" weight="fill" className={LOOK[state][1]} />
        )}
      </span>
      <span>{text}</span>
      {state === "error" && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex cursor-pointer items-center gap-1 font-medium text-link-primary underline-offset-2 hover:underline"
        >
          <Icon icon={ArrowClockwise} size="xs" weight="bold" />
          {retryLabel ?? words.retry}
        </button>
      )}
    </span>
  );
}
