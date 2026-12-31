import {
  ArrowClockwise,
  LinkBreak,
  LockSimple,
  WarningCircle,
  Wrench,
} from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../button/button";
import { CopyButton } from "../copy-button/copy-button";
import { Countdown } from "../countdown/countdown";
import { Plate } from "../empty-state/empty-state";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import type { DateValue } from "../lib/time";
import { useWords } from "../lib/use-words";
import { errorPageWords } from "./words";

export type ErrorPageKind = "not-found" | "no-access" | "error" | "maintenance";

const KINDS = {
  "not-found": { icon: LinkBreak, title: "notFound", text: "notFoundText" },
  "no-access": { icon: LockSimple, title: "noAccess", text: "noAccessText" },
  error: { icon: WarningCircle, title: "error", text: "errorText" },
  maintenance: { icon: Wrench, title: "maintenance", text: "maintenanceText" },
} as const satisfies Record<ErrorPageKind, { icon: IconComponent; title: string; text: string }>;

export interface ErrorPageProps {
  /** What went wrong. Picks the icon, the words and the buttons. */
  kind: ErrorPageKind;
  /** In Title Case: "You Can't Open Payroll Yet". Defaults to words for the kind. */
  title?: string;
  /** One or two sentences: why, and what people can do now. Defaults to words for the kind. */
  children?: ReactNode;
  /** Where Go to Home leads. `null` leaves the button out. Maintenance never has it. @default "/" */
  homeHref?: string | null;
  /** Adds Try Again, for `error`. The button waits for the promise that it returns. */
  onRetry?: () => unknown;
  /**
   * Adds Ask for Access, for `no-access`. When its promise is done, the page says that the
   * question is on its way. When it fails, the button is there again.
   */
  onAskForAccess?: () => unknown;
  /** The number of the mistake in your logs, for `error`. People can copy it for support. */
  reference?: string;
  /** When the app is ready again, for `maintenance`. Shows a clock that runs down. */
  until?: DateValue;
  /** When the maintenance began. The clock then also shows how much of the time is over. */
  from?: DateValue;
  /** Called once when the time is over, for example to load the app again. */
  onReady?: () => void;
  /** A drawing in place of the icon, such as an `<AnimatedScene name="maintenance" />`. */
  illustration?: ReactNode;
  /** More buttons after the built-in ones, such as Search. */
  actions?: ReactNode;
  /**
   * Your logo and the name of the app. With it the part fills the window, for a page without an
   * App Shell around it, such as maintenance or a mistake before people have signed in.
   */
  brand?: ReactNode;
  /** 2 under a Page Header, which has the main heading already. @default 1 */
  headingLevel?: 1 | 2 | 3;
  className?: string;
}

/**
 * A whole page for the moments when there is no page: a wrong address, no access, a mistake on
 * your side, or planned maintenance. It says what happened and what people can do now.
 */
export function ErrorPage({
  kind,
  title,
  children,
  homeHref = "/",
  onRetry,
  onAskForAccess,
  reference,
  until,
  from,
  onReady,
  illustration,
  actions,
  brand,
  headingLevel = 1,
  className,
}: ErrorPageProps): ReactElement {
  const words = useWords("errorPage", errorPageWords);
  const heading = useRef<HTMLHeadingElement>(null);
  const [busy, setBusy] = useState(false);
  const [asked, setAsked] = useState(false);
  const look = KINDS[kind];
  const Heading = `h${headingLevel}` as const;
  // The button is gone after asking, so the focus moves to what the page says now, in the same step.
  useLayoutEffect(() => {
    if (asked) heading.current?.focus();
  }, [asked]);

  const run = async (work: () => unknown) => {
    setBusy(true);
    try {
      await work();
      return true;
    } catch (error) {
      reportError(error);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const main =
    kind === "error" && onRetry ? (
      <Button
        loading={busy}
        startIcon={<Icon icon={ArrowClockwise} />}
        onClick={() => void run(onRetry)}
      >
        {words.tryAgain}
      </Button>
    ) : kind === "no-access" && onAskForAccess && !asked ? (
      <Button loading={busy} onClick={async () => setAsked(await run(onAskForAccess))}>
        {words.askForAccess}
      </Button>
    ) : null;
  const home = homeHref !== null && kind !== "maintenance" && (
    <Button href={homeHref} variant={main || asked ? "secondary" : "primary"}>
      {words.goHome}
    </Button>
  );

  const content = (
    <div
      data-kind={kind}
      className={cn(
        "mx-auto flex w-full max-w-md flex-col items-center gap-stack-md px-4 py-16 text-center",
        brand && "my-auto",
        className,
      )}
    >
      {illustration ?? (
        <Plate
          icon={look.icon}
          color={kind === "error" ? "text-empty-state-danger" : undefined}
          size="lg"
        />
      )}
      <div className="flex flex-col gap-stack-xs">
        <Heading
          ref={heading}
          tabIndex={-1}
          className="type-heading-04 text-balance text-empty-state-title outline-none"
        >
          {asked ? words.asked : (title ?? words[look.title])}
        </Heading>
        <div className="type-body-02 text-empty-state-text">
          {asked ? words.askedText : (children ?? words[look.text])}
        </div>
      </div>
      {kind === "maintenance" && until !== undefined && (
        <Countdown
          label={words.readyAgain}
          due={until}
          from={from}
          onDue={onReady}
          className="w-full max-w-sm text-start"
        />
      )}
      {(main || home || actions) && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {main}
          {home}
          {actions}
        </div>
      )}
      {kind === "error" && reference && (
        <CopyButton
          variant="ghost"
          size="sm"
          value={reference}
          label={words.copyReference(reference)}
        />
      )}
    </div>
  );

  if (!brand) return content;
  return (
    <main className="flex min-h-dvh flex-col bg-background p-page-margin max-md:p-4">
      <div className="flex items-center gap-2 type-heading-02 text-text-primary">{brand}</div>
      {content}
    </main>
  );
}
