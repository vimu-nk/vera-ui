import { ArrowClockwise, House, Wrench } from "@phosphor-icons/react";
import {
  Button,
  CopyButton,
  Countdown,
  EmptyState,
  Icon,
  Link,
  Page,
  PageHeader,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { ago, ahead } from "../data-display/data";
import { wait } from "../layout/wait";
import { VeraMark } from "../navigation/data";
import type { Go } from "./frame";

/** The address was wrong. The menu stays, so people are never at a dead end. */
export function NotFound({ go }: { go: Go }): ReactElement {
  return (
    <Page>
      <EmptyState
        kind="no-results"
        size="lg"
        title="We Can't Find That Page"
        actions={
          <>
            <Button startIcon={<Icon icon={House} />} onClick={() => go("home")}>
              Go to Home
            </Button>
            <Button variant="secondary" onClick={() => go("search")}>
              Search
            </Button>
          </>
        }
      >
        It may have moved, or the link has a mistake in it.
      </EmptyState>
    </Page>
  );
}

/** The page is there, but not for them. It says who can help, and asks that person for them. */
export function NoAccess({ title }: { title: string }): ReactElement {
  const [asked, setAsked] = useState<"no" | "asking" | "yes">("no");
  return (
    <Page header={<PageHeader title={title} />}>
      <EmptyState
        kind="no-access"
        size="lg"
        title={asked === "yes" ? "Roger Bennett Has Your Question" : "You Can't Open Payroll Yet"}
        actions={
          asked === "yes" ? undefined : (
            <Button
              loading={asked === "asking"}
              onClick={async () => {
                setAsked("asking");
                await wait(500);
                setAsked("yes");
              }}
            >
              Ask for Access
            </Button>
          )
        }
      >
        {asked === "yes"
          ? "You get a notification when there is an answer."
          : "It shows what people earn, so only a few can see it. Roger Bennett decides who."}
      </EmptyState>
    </Page>
  );
}

const REFERENCE = "VW-7F3A-0612";

/** Our mistake, not theirs. Trying again comes first, and the reference is ready for support. */
export function Broken({ title }: { title: string }): ReactElement {
  const [trying, setTrying] = useState(false);
  return (
    <Page header={<PageHeader title={title} />}>
      <EmptyState
        kind="error"
        size="lg"
        title="We Couldn't Load This Page"
        actions={
          <>
            <Button
              loading={trying}
              startIcon={<Icon icon={ArrowClockwise} />}
              onClick={async () => {
                setTrying(true);
                await wait(700);
                setTrying(false);
              }}
            >
              Try Again
            </Button>
            <CopyButton variant="secondary" value={REFERENCE} label={`Copy ${REFERENCE}`} />
          </>
        }
      >
        This is our mistake, and nothing you saved is lost. If it keeps happening, send us the
        number below.
      </EmptyState>
    </Page>
  );
}

/** Planned work: how long it still takes, and that people's work is safe. */
export function Maintenance(): ReactElement {
  return (
    <main className="flex min-h-dvh flex-col bg-background px-6 py-6 max-md:px-4">
      <div className="flex items-center gap-2.5 type-heading-02 text-text-primary">
        <VeraMark />
        Vera Works
      </div>
      <div className="m-auto flex w-full max-w-lg flex-col gap-2 py-10">
        <EmptyState icon={Wrench} size="lg" title="Back in Less Than an Hour" headingLevel={2}>
          We are moving to faster servers. Everything you saved is safe, and this page opens the app
          again by itself.
        </EmptyState>
        <div className="mx-auto w-full max-w-sm pb-6">
          <Countdown label="Ready Again" from={ago(0, 0, 70)} due={ahead(0, 50 / 60)} />
        </div>
        <p className="m-0 text-center type-helper-01 text-text-secondary">
          <Link href="sign-in">See Live Updates on the Status Page</Link>
        </p>
      </div>
    </main>
  );
}
