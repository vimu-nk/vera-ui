import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { ArrowClockwise, CaretRight, WarningCircle } from "@phosphor-icons/react";
import {
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
  useId,
  useState,
} from "react";
import { Button } from "../button/button";
import { EmptyState } from "../empty-state/empty-state";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { caretMotion, panelMotion } from "../lib/panel";
import { useWords } from "../lib/use-words";
import { SkeletonGroup, SkeletonText } from "../skeleton/skeleton";
import { containerWords } from "./words";

/** True inside a Container, so one placed in another drops its box. */
const Inside = createContext(false);

export interface ContainerProps {
  /** Names the section, in Title Case: "Pay Details". */
  title?: ReactNode;
  /** A sentence under the title. */
  description?: ReactNode;
  /** How many things are inside, shown beside the title. */
  count?: number;
  /** An icon before the title. */
  icon?: ReactNode;
  /** Buttons at the end of the header: Edit, or an Overflow Menu. */
  actions?: ReactNode;
  /** A quiet strip along the bottom, such as a View All link or when it was updated. */
  footer?: ReactNode;
  children?: ReactNode;
  /** `none` lets a table or list run to the edges. @default "md" */
  padding?: "none" | "md";
  /** Lets people fold it away. Only for content that is optional. */
  collapsible?: boolean;
  /** @default true */
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** What to draw in place of the content. @default "ready" */
  state?: "ready" | "loading" | "empty" | "error";
  /** Your own skeleton while loading, in the shape of what is coming. */
  skeleton?: ReactNode;
  /** Your own words when empty, usually an `EmptyState size="sm"`. */
  empty?: ReactNode;
  /** A sentence on what went wrong. @default "This part couldn't load." */
  errorText?: ReactNode;
  /** Shows Try Again when `state` is error. */
  onRetry?: () => void;
  /** @default 2 */
  headingLevel?: 2 | 3 | 4;
  id?: string;
  className?: string;
}

const PAD = "px-4 compact:px-3";

/**
 * The standard box for one section of a page: title, actions, content and footer. It draws its
 * own loading, empty and error states. A Container inside another loses its box, because boxes
 * in boxes make a page hard to read.
 */
export function Container({
  title,
  description,
  count,
  icon,
  actions,
  footer,
  children,
  padding = "md",
  collapsible = false,
  defaultOpen = true,
  open: controlled,
  onOpenChange,
  state = "ready",
  skeleton,
  empty,
  errorText,
  onRetry,
  headingLevel = 2,
  id,
  className,
}: ContainerProps): ReactElement {
  const words = useWords("container", containerWords);
  const write = useCount();
  const nested = useContext(Inside);
  const [own, setOwn] = useState(defaultOpen);
  const open = collapsible ? (controlled ?? own) : true;
  const headingId = useId();
  const Heading = `h${headingLevel}` as const;
  const inset = nested ? "" : PAD;

  const heading = title !== undefined && (
    <span className="flex min-w-0 items-center gap-2">
      {icon && <span className="flex shrink-0 text-box-icon">{icon}</span>}
      <span className="min-w-0 break-words">{title}</span>
      {count !== undefined && (
        <span className="type-body-compact-01 font-normal text-box-description tabular-nums">
          <span aria-hidden="true">({write(count)})</span>
          <span className="sr-only">{words.items(write(count))}</span>
        </span>
      )}
      {/* A closed section never hides that something in it is wrong. */}
      {!open && state === "error" && (
        <Icon
          icon={WarningCircle}
          size="sm"
          weight="fill"
          label={words.hasError}
          className="shrink-0 text-support-danger-icon"
        />
      )}
    </span>
  );

  const body =
    state === "loading" ? (
      <SkeletonGroup label={typeof title === "string" ? words.loadingNamed(title) : words.loading}>
        {skeleton ?? <SkeletonText lines={3} />}
      </SkeletonGroup>
    ) : state === "error" ? (
      <div role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Icon
          icon={WarningCircle}
          size="md"
          weight="fill"
          className="shrink-0 text-support-danger-icon"
        />
        <span className="min-w-0 flex-1 basis-40 type-body-compact-01">
          {errorText ?? words.failed}
        </span>
        {onRetry && (
          <Button
            variant="secondary"
            size="sm"
            startIcon={<Icon icon={ArrowClockwise} />}
            onClick={onRetry}
          >
            {words.tryAgain}
          </Button>
        )}
      </div>
    ) : state === "empty" ? (
      <div className="text-box-description">
        {empty ?? (
          <EmptyState size="sm" headingLevel={headingLevel === 4 ? 4 : 3} className="py-2" />
        )}
      </div>
    ) : (
      children
    );
  const flush = padding === "none" && state === "ready";

  const content = (
    <>
      <div
        data-flush={(flush && !nested) || undefined}
        className={cn(
          "type-body-01",
          !flush && inset,
          !flush && (heading ? "pt-1 pb-4 compact:pb-3" : "py-4 compact:py-3"),
        )}
      >
        {body}
      </div>
      {footer && (
        <div
          className={cn(
            "border-t border-box-divider py-2.5 type-body-compact-01 text-box-description",
            inset,
          )}
        >
          {footer}
        </div>
      )}
    </>
  );

  return (
    <Inside.Provider value={true}>
      <section
        id={id}
        aria-labelledby={heading ? headingId : undefined}
        data-state={state}
        data-nested={nested || undefined}
        className={cn(
          "min-w-0",
          !nested &&
            "overflow-clip rounded-box border border-box-border bg-box-background text-text-primary",
          className,
        )}
      >
        <BaseCollapsible.Root
          open={open}
          onOpenChange={(next) => {
            setOwn(next);
            onOpenChange?.(next);
          }}
        >
          {(heading || actions) && (
            <div
              className={cn(
                "relative flex flex-wrap items-start justify-between gap-x-4 gap-y-2",
                inset,
                "pt-3 compact:pt-2.5",
                flush || !open ? "pb-3 compact:pb-2.5" : "pb-2",
                flush && open && "border-b border-box-divider",
              )}
            >
              <div className="flex min-w-0 flex-1 basis-48 items-start gap-1.5">
                <div className="min-w-0 flex-1 py-1">
                  {heading && (
                    <Heading
                      id={headingId}
                      className={cn(
                        nested ? "type-heading-compact-01" : "type-heading-02",
                        "text-box-title",
                      )}
                    >
                      {collapsible ? (
                        <BaseCollapsible.Trigger
                          className={cn(
                            "group/fold flex min-w-0 cursor-pointer items-center gap-1.5 rounded-control text-start",
                            // The whole header opens it, not only the words.
                            "after:absolute after:inset-0 after:content-['']",
                            "outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus focus-visible:after:rounded-box",
                          )}
                        >
                          <span
                            className={cn(
                              caretMotion,
                              "text-box-icon group-data-[panel-open]/fold:rotate-90",
                            )}
                          >
                            <Icon icon={CaretRight} size="sm" weight="bold" />
                          </span>
                          {heading}
                        </BaseCollapsible.Trigger>
                      ) : (
                        heading
                      )}
                    </Heading>
                  )}
                  {description && (
                    <p
                      className={cn(
                        "mt-0.5 type-body-compact-01 text-box-description",
                        collapsible && "ps-5.5",
                      )}
                    >
                      {description}
                    </p>
                  )}
                </div>
              </div>
              {actions && (
                <div className="relative z-1 flex shrink-0 items-center gap-2">{actions}</div>
              )}
            </div>
          )}
          {collapsible ? (
            <BaseCollapsible.Panel
              hiddenUntilFound
              className={cn(panelMotion, "h-(--collapsible-panel-height)")}
            >
              {content}
            </BaseCollapsible.Panel>
          ) : (
            content
          )}
        </BaseCollapsible.Root>
      </section>
    </Inside.Provider>
  );
}

export interface ContainerSectionProps {
  /** In Title Case. */
  title?: ReactNode;
  children: ReactNode;
  /** @default 3 */
  headingLevel?: 3 | 4 | 5;
  className?: string;
}

/** Splits a Container into parts with a line, in place of a box inside a box. */
export function ContainerSection({
  title,
  children,
  headingLevel = 3,
  className,
}: ContainerSectionProps): ReactElement {
  const Heading = `h${headingLevel}` as const;
  return (
    <div
      className={cn(
        "-mx-4 border-t border-box-divider px-4 py-4 first:border-t-0 first:pt-0 last:pb-0 compact:-mx-3 compact:px-3 compact:py-3",
        className,
      )}
    >
      {title && <Heading className="mb-2 type-heading-compact-01 text-box-title">{title}</Heading>}
      {children}
    </div>
  );
}
