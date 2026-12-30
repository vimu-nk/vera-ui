import { type ReactElement, type ReactNode, useId } from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { CloseButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { type Tone, toneIcons, toneNames } from "../lib/tones";
import { useWords } from "../lib/use-words";
import { sectionMessageWords } from "./words";

const TONES: Record<Tone, [string, string]> = {
  neutral: [
    "bg-message-neutral-background border-message-neutral-border",
    "text-message-neutral-icon",
  ],
  info: ["bg-message-info-background border-message-info-border", "text-message-info-icon"],
  success: [
    "bg-message-success-background border-message-success-border",
    "text-message-success-icon",
  ],
  warning: [
    "bg-message-warning-background border-message-warning-border",
    "text-message-warning-icon",
  ],
  danger: ["bg-message-danger-background border-message-danger-border", "text-message-danger-icon"],
  discovery: [
    "bg-message-discovery-background border-message-discovery-border",
    "text-message-discovery-icon",
  ],
};

export interface SectionMessageProps {
  /** @default "info" */
  tone?: Tone;
  /** What happened, in Title Case: "Payroll Closes in 2 Days". */
  title?: string;
  /** Full sentences: what it means and what to do next. */
  children?: ReactNode;
  /** Up to two actions, such as buttons or links. */
  actions?: ReactNode;
  /** Shows a ✕. */
  onDismiss?: () => void;
  /** Replaces the tone's icon. */
  icon?: IconComponent;
  /** The title's heading level, to fit the page outline. @default 3 */
  headingLevel?: 2 | 3 | 4 | 5;
  /** Announce it to screen readers when it appears (use for messages that show after an action). */
  live?: boolean;
  className?: string;
}

/** A message about one part of the page: a form, a card or a table. */
export function SectionMessage({
  tone = "info",
  title,
  children,
  actions,
  onDismiss,
  icon,
  headingLevel = 3,
  live = false,
  className,
}: SectionMessageProps): ReactElement {
  const words = useWords("sectionMessage", sectionMessageWords);
  const tones = useWords("tones", toneNames);
  const id = useId();
  const [box, iconColor] = TONES[tone];
  const Heading = `h${headingLevel}` as const;
  const role = live ? (tone === "danger" || tone === "warning" ? "alert" : "status") : "region";
  return (
    <section
      role={role === "region" ? undefined : role}
      aria-labelledby={title ? id : undefined}
      aria-label={title ? undefined : tones[tone]}
      data-tone={tone}
      className={cn(
        "flex gap-3 rounded-message border p-inset-lg text-message-body",
        live && "animate-enter reduced-motion:animate-none",
        box,
        className,
      )}
    >
      <span className={cn("flex h-lh shrink-0 items-center type-body-compact-01", iconColor)}>
        <Icon icon={icon ?? toneIcons[tone]} size="md" weight="fill" />
      </span>
      <div className="min-w-0 flex-1">
        {title && (
          <Heading id={id} className="type-heading-compact-01 text-message-title">
            <span className="sr-only">{tones[tone]}: </span>
            {title}
          </Heading>
        )}
        {children && (
          <div className={cn("type-body-compact-01", title && "mt-1")}>
            {!title && <span className="sr-only">{tones[tone]}: </span>}
            {children}
          </div>
        )}
        {actions && <div className="mt-3 flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {onDismiss && (
        <CloseButton label={words.dismiss} onClick={onDismiss} className="-mt-1 -mr-1" />
      )}
    </section>
  );
}
