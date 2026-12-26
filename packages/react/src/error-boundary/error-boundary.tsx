import { ArrowClockwise, WarningCircle } from "@phosphor-icons/react";
import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "../button/button";
import { CopyButton } from "../copy-button/copy-button";
import { Plate } from "../empty-state/empty-state";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { errorBoundaryWords } from "./words";

export interface ErrorBoundaryFallbackProps {
  error: Error;
  /** Clears the error and draws the part again. */
  reset: () => void;
}

export interface ErrorBoundaryProps {
  children: ReactNode;
  /** Your own fallback. The default is a calm Empty State with Try Again. */
  fallback?: (props: ErrorBoundaryFallbackProps) => ReactNode;
  /** Names the part that is missing, in Title Case. @default "This Part Couldn't Load" */
  title?: string;
  /** @default "Try again, or copy the details for support." */
  description?: ReactNode;
  /** Report the error, for example to your logging service. */
  onError?: (error: Error, info: ErrorInfo) => void;
  /** When any of these change, the boundary resets by itself (for example a route or record id). */
  resetKeys?: readonly unknown[];
  /**
   * compact: icon beside the words, left aligned, for cards and table cells. full: centered
   * with the framed icon, for panels and pages. auto picks by the space the part has
   * (compact below 24rem wide), so a broken card doesn't grow much taller than it was.
   * @default "auto"
   */
  layout?: "auto" | "compact" | "full";
  /** Size of the full layout. @default "sm" */
  size?: "sm" | "md" | "lg";
}

interface State {
  error: Error | null;
}

/**
 * Catches a crash in one part of the page and shows a calm message with Try Again, so the
 * rest of the page keeps working. Copy Error Details gives support something to go on.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  componentDidUpdate(previous: ErrorBoundaryProps): void {
    if (!this.state.error) return;
    const now = this.props.resetKeys ?? [];
    const before = previous.resetKeys ?? [];
    if (now.length !== before.length || now.some((key, i) => !Object.is(key, before[i]))) {
      this.reset();
    }
  }

  reset = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.fallback) return this.props.fallback({ error, reset: this.reset });
    const details = `${error.name}: ${error.message}\n${error.stack ?? ""}`.trim();
    return (
      <ErrorFallback
        title={this.props.title}
        description={this.props.description}
        details={details}
        reset={this.reset}
        layout={this.props.layout ?? "auto"}
        size={this.props.size ?? "sm"}
      />
    );
  }
}

/* Each look written out in full, because Tailwind only sees whole class names.
   AUTO switches to the full look when the container is at least 24rem wide. */
const LOOK = {
  compact: {
    root: "flex items-start gap-3 px-4 py-3 text-left",
    mark: "flex",
    plate: "hidden",
    actions: "justify-start",
    copyIcon: "contents",
    copyLabel: "hidden",
  },
  full: {
    root: "mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-6 text-center",
    mark: "hidden",
    plate: "flex",
    actions: "justify-center",
    copyIcon: "hidden",
    copyLabel: "contents",
  },
  auto: {
    root: "flex items-start gap-3 px-4 py-3 text-left @sm:mx-auto @sm:max-w-md @sm:flex-col @sm:items-center @sm:py-6 @sm:text-center",
    mark: "flex @sm:hidden",
    plate: "hidden @sm:flex",
    actions: "justify-start @sm:justify-center",
    copyIcon: "contents @sm:hidden",
    copyLabel: "hidden @sm:contents",
  },
} as const;

const TITLE = {
  compact: {
    sm: "type-heading-compact-01",
    md: "type-heading-compact-01",
    lg: "type-heading-compact-01",
  },
  full: { sm: "type-heading-compact-01", md: "type-heading-02", lg: "type-heading-03" },
  auto: {
    sm: "type-heading-compact-01",
    md: "type-heading-compact-01 @sm:type-heading-02",
    lg: "type-heading-compact-01 @sm:type-heading-03",
  },
} as const;

const TEXT = {
  compact: { sm: "type-body-compact-01", md: "type-body-compact-01", lg: "type-body-compact-01" },
  full: { sm: "type-body-compact-01", md: "type-body-01", lg: "type-body-01" },
  auto: {
    sm: "type-body-compact-01",
    md: "type-body-compact-01 @sm:type-body-01",
    lg: "type-body-compact-01 @sm:type-body-01",
  },
} as const;

function ErrorFallback({
  title,
  description,
  details,
  reset,
  layout,
  size,
}: {
  title: string | undefined;
  description: ReactNode;
  details: string;
  reset: () => void;
  layout: "auto" | "compact" | "full";
  size: "sm" | "md" | "lg";
}): ReactNode {
  const words = useWords("errorBoundary", errorBoundaryWords);
  const look = LOOK[layout];
  return (
    <div role="alert" className="@container">
      <div data-layout={layout} className={look.root}>
        <span className={cn("h-5 shrink-0 items-center", look.mark)}>
          <Icon icon={WarningCircle} size={20} className="text-empty-state-danger" />
        </span>
        <span className={look.plate}>
          <Plate icon={WarningCircle} color="text-empty-state-danger" size={size} />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <p className={cn("text-empty-state-title", TITLE[layout][size])}>
            {title ?? words.title}
          </p>
          <div className={cn("text-empty-state-text", TEXT[layout][size])}>
            {description ?? words.description}
          </div>
          <div className={cn("mt-2 flex flex-wrap items-center gap-2", look.actions)}>
            <Button
              variant="secondary"
              size="sm"
              onClick={reset}
              startIcon={<Icon icon={ArrowClockwise} />}
            >
              {words.tryAgain}
            </Button>
            <span className={look.copyIcon}>
              <CopyButton
                value={details}
                label={words.copyDetails}
                iconOnly
                variant="secondary"
                size="sm"
              />
            </span>
            <span className={look.copyLabel}>
              <CopyButton value={details} label={words.copyDetails} variant="ghost" size="sm" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
