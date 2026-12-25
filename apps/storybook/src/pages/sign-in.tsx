import {
  ArrowLeft,
  Buildings,
  CaretRight,
  EnvelopeSimple,
  Fingerprint,
} from "@phosphor-icons/react";
import {
  Avatar,
  Button,
  Checkbox,
  Divider,
  EmptyState,
  Field,
  Form,
  Icon,
  ItemList,
  Link,
  OneTimeCode,
  PasswordInput,
  SectionMessage,
  StepTransition,
  TextInput,
} from "@vera-ui/react";
import { type ReactElement, type ReactNode, useEffect, useState } from "react";
import { wait } from "../layout/wait";
import { VeraMark } from "../navigation/data";
import type { Go } from "./frame";
import { OfficeClocks } from "./office-clocks";

const STEPS = ["password", "forgot", "sent", "code", "company"];
const EMAIL = "nicole@example.com";

/**
 * Everything before the app: the password, a forgotten one, the code from the phone, and which
 * company to open. One question on the screen at a time.
 */
export function SignInPage({ step, go }: { step?: string; go: Go }): ReactElement {
  const [email, setEmail] = useState(step ? EMAIL : "");
  const at = step && STEPS.includes(step) ? step : "password";
  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <main className="flex min-w-0 flex-col px-6 py-6 max-md:px-4">
        <div className="flex items-center gap-2.5 type-heading-02 text-text-primary">
          <VeraMark />
          Vera Works
        </div>
        <div className="m-auto w-full max-w-sm py-10">
          <StepTransition step={STEPS.indexOf(at)}>
            {at === "password" && <Password email={email} onEmail={setEmail} go={go} />}
            {at === "forgot" && <Forgot email={email} onEmail={setEmail} go={go} />}
            {at === "sent" && (
              <EmptyState
                icon={EnvelopeSimple}
                title="Check Your Email"
                actions={
                  <Button variant="secondary" onClick={() => go("sign-in")}>
                    Back to Sign In
                  </Button>
                }
              >
                If {email} has an account, a link to choose a new password is on its way. It works
                for 30 minutes.
              </EmptyState>
            )}
            {at === "code" && <Code go={go} />}
            {at === "company" && <Company go={go} />}
          </StepTransition>
        </div>
        <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 type-helper-01 text-text-secondary">
          <Link href="help">Help</Link>
          <Link href="privacy">Privacy</Link>
          <Link href="maintenance">System Status</Link>
        </p>
      </main>
      <aside
        data-theme="dark"
        aria-label="Office Hours"
        className="flex flex-col justify-end bg-blue-900 p-12 max-lg:hidden xl:p-16"
      >
        <div className="flex w-full max-w-xl flex-col gap-10">
          <p className="m-0 max-w-md type-heading-04 text-text-primary">
            Three offices, one place to work.
          </p>
          <OfficeClocks />
        </div>
      </aside>
    </div>
  );
}

function Step({
  title,
  words,
  onBack,
  children,
}: {
  title: string;
  words?: ReactNode;
  onBack?: () => void;
  children: ReactNode;
}): ReactElement {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        {onBack && (
          <Button
            variant="ghost"
            size="sm"
            className="-ms-2 mb-2 self-start"
            startIcon={<Icon icon={ArrowLeft} />}
            onClick={onBack}
          >
            Back
          </Button>
        )}
        <h1 className="m-0 type-heading-05 text-text-primary">{title}</h1>
        {words && <p className="m-0 type-body-01 text-text-secondary">{words}</p>}
      </div>
      {children}
    </div>
  );
}

function Password({
  email,
  onEmail,
  go,
}: {
  email: string;
  onEmail: (email: string) => void;
  go: Go;
}): ReactElement {
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(5);
  return (
    <Step title="Sign In">
      {left < 5 && (
        <SectionMessage tone="danger" live>
          That email and password don't belong together. You can try {left} more times.
        </SectionMessage>
      )}
      <Form
        errorSummary={false}
        className="flex flex-col gap-4"
        onFormSubmit={async (values) => {
          setBusy(true);
          await wait(500);
          setBusy(false);
          if (values.password === "wrong") setLeft(left - 1);
          else go("sign-in/code");
        }}
      >
        <Field
          label="Email"
          name="email"
          required
          messages={{ valueMissing: "Enter your email.", typeMismatch: "Enter a full email." }}
        >
          <TextInput
            type="email"
            autoComplete="username"
            size="lg"
            value={email}
            onValueChange={onEmail}
          />
        </Field>
        <Field
          label="Password"
          name="password"
          required
          messages={{ valueMissing: "Enter your password." }}
        >
          <PasswordInput size="lg" />
        </Field>
        <Link href="sign-in/forgot" className="self-start type-body-compact-01">
          Forgot Your Password?
        </Link>
        <Button type="submit" size="lg" loading={busy} className="w-full">
          Sign In
        </Button>
      </Form>
      <Divider align="center">or</Divider>
      <div className="flex flex-col gap-2">
        <Button
          variant="secondary"
          size="lg"
          className="w-full"
          startIcon={<Icon icon={Fingerprint} />}
          onClick={() => go("sign-in/company")}
        >
          Use a Passkey
        </Button>
        <Button
          variant="secondary"
          size="lg"
          className="w-full"
          startIcon={<Icon icon={Buildings} />}
          onClick={() => go("sign-in/company")}
        >
          Use Your Company Account
        </Button>
      </div>
    </Step>
  );
}

function Forgot({
  email,
  onEmail,
  go,
}: {
  email: string;
  onEmail: (email: string) => void;
  go: Go;
}): ReactElement {
  return (
    <Step
      title="Forgot Your Password?"
      words="Tell us your email and we send you a link to choose a new one."
      onBack={() => go("sign-in")}
    >
      <Form
        errorSummary={false}
        className="flex flex-col gap-5"
        onFormSubmit={() => go("sign-in/sent")}
      >
        <Field label="Email" name="email" required>
          <TextInput
            type="email"
            autoComplete="username"
            size="lg"
            value={email}
            onValueChange={onEmail}
          />
        </Field>
        <Button type="submit" size="lg" className="w-full">
          Send the Link
        </Button>
      </Form>
    </Step>
  );
}

function Code({ go }: { go: Go }): ReactElement {
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
  const [seconds, setSeconds] = useState(30);
  const counting = seconds > 0;
  useEffect(() => {
    if (!counting) return;
    const timer = setInterval(() => setSeconds((left) => left - 1), 1000);
    return () => clearInterval(timer);
  }, [counting]);
  return (
    <Step
      title="Enter Your Code"
      words="We sent six digits to the phone that ends in 21."
      onBack={() => go("sign-in")}
    >
      <Field
        label="Code"
        error={wrong ? "That code isn't right. Check the newest message." : undefined}
      >
        <OneTimeCode
          size="lg"
          groupSize={3}
          value={code}
          onValueChange={(next) => {
            setCode(next);
            setWrong(false);
          }}
          onValueComplete={async (next) => {
            await wait(400);
            if (next === "000000") {
              setWrong(true);
              setCode("");
            } else go("sign-in/company");
          }}
        />
      </Field>
      <Checkbox label="Don't ask again on this device for 30 days" />
      <Button
        variant="secondary"
        disabled={counting}
        className="self-start tabular-nums"
        onClick={() => setSeconds(30)}
      >
        {counting ? `Send Another Code in ${seconds} s` : "Send Another Code"}
      </Button>
    </Step>
  );
}

const COMPANIES = [
  { id: "lansdowne", name: "Lansdowne Traders", role: "Finance Manager. You were here yesterday." },
  { id: "hill", name: "Hill Country Foods", role: "Accountant" },
  { id: "southern", name: "Southern Motors", role: "Can only look" },
];

function Company({ go }: { go: Go }): ReactElement {
  return (
    <Step title="Choose a Company" words="You can change to another one at any time.">
      <div className="overflow-hidden rounded-container border border-border-subtle-01 bg-layer-01">
        <ItemList
          label="Your Companies"
          onItemPress={() => go("home")}
          items={COMPANIES.map(({ id, name, role }) => ({
            id,
            title: name,
            description: role,
            start: <Avatar name={name} kind="thing" size="lg" decorative />,
            end: <Icon icon={CaretRight} size="sm" className="text-text-secondary" />,
          }))}
        />
      </div>
    </Step>
  );
}
