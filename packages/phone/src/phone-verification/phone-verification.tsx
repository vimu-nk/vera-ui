import { ArrowClockwise, ChatText, PhoneCall, SealCheck } from "@phosphor-icons/react";
import {
  announce,
  Button,
  Field,
  Icon,
  InlineMessage,
  OneTimeCode,
  useFormat,
} from "@vera-ui/react";
import { cn, resolveLocale, useWords, withNode } from "@vera-ui/react/kit";
import { type ReactElement, useEffect, useRef, useState } from "react";
import type { CountryMarkLook } from "../country-picker/country-picker";
import { countryOf, findCountry } from "../lib/countries";
import { formatPhone, type PhoneReading, phoneProblem } from "../lib/read-phone";
import { PhoneInput } from "../phone-input/phone-input";
import { phoneWords } from "../words";

/** How the code reaches people. */
export type CodeWay = "text" | "call";

export interface PhoneVerificationProps {
  /** The number to start with: "+12125550123". */
  defaultValue?: string;
  /** Already checked, so it opens with the number and Change. */
  defaultVerified?: boolean;
  /**
   * Your app sends the code. Return a promise, and throw an Error with a sentence when it did not
   * work: "This number has had too many codes today."
   */
  onSend: (value: string, way: CodeWay) => unknown;
  /** Your app checks the code. Give back false, or throw an Error with a sentence, when it is wrong. */
  onCheck: (value: string, code: string) => boolean | Promise<boolean>;
  /** The number is theirs. */
  onVerified?: (value: string) => void;
  /** Names the number, in Title Case. @default "Mobile Number" */
  label?: string;
  /** Why you ask: "We only use it to sign you in." */
  description?: string;
  /** Text message first. Add "call" for people who can't get one. @default ["text"] */
  ways?: readonly CodeWay[];
  /** Digits in the code. @default 6 */
  codeLength?: number;
  /** Seconds before the code can be sent again. @default 30 */
  wait?: number;
  /** Where numbers without a country code are from. */
  defaultCountry?: string;
  /** Only numbers from these countries. */
  countries?: readonly string[];
  /** Countries to put first in the list. */
  suggested?: readonly string[];
  /** How countries are marked: with "letters", with a "flag", or with "both". @default "letters" */
  mark?: CountryMarkLook;
  className?: string;
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** The first box to type in. The list of countries has a hidden one before it. */
const FIRST_BOX = "input:not([type=hidden], [aria-hidden=true])";

const reason = (error: unknown, otherwise: string) =>
  error instanceof Error && error.message ? error.message : otherwise;

/**
 * Checks that a number belongs to the person: send a code, type it, done. The code is checked as
 * soon as it is complete, phones offer it from the message, and it can be sent again after a
 * short wait. Your app sends the messages.
 */
export function PhoneVerification({
  defaultValue = "",
  defaultVerified = false,
  onSend,
  onCheck,
  onVerified,
  label: ownLabel,
  description,
  ways = ["text"],
  codeLength = 6,
  wait = 30,
  defaultCountry,
  countries,
  suggested,
  mark,
  className,
}: PhoneVerificationProps): ReactElement {
  const words = useWords("phone", phoneWords);
  const label = ownLabel ?? words.mobileNumber;
  const locale = resolveLocale(useFormat().locale);
  const [value, setValue] = useState(defaultValue);
  const [reading, setReading] = useState<PhoneReading | null>(null);
  const [step, setStep] = useState<"number" | "code" | "done">(
    defaultVerified && defaultValue ? "done" : "number",
  );
  const [way, setWay] = useState<CodeWay>(ways[0] ?? "text");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<CodeWay | "check" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [left, setLeft] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const wrong = useRef(false);

  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => {
      setLeft(left - 1);
      if (left === 1) announce(words.askAgainNow);
    }, 1000);
    return () => clearTimeout(timer);
  }, [left, words]);

  // Each step starts at its first control, so nobody has to look for it.
  useEffect(() => {
    if (!moved.current) return;
    const first = step === "done" ? "[data-done]" : FIRST_BOX;
    root.current?.querySelector<HTMLElement>(first)?.focus();
  }, [step]);
  // After a wrong code, only once the box is on again: a box that is off can't take the focus.
  useEffect(() => {
    if (busy || !wrong.current) return;
    wrong.current = false;
    root.current?.querySelector<HTMLElement>(FIRST_BOX)?.focus();
  }, [busy]);
  const go = (next: typeof step) => {
    moved.current = true;
    setProblem(null);
    setStep(next);
  };

  const send = async (by: CodeWay) => {
    if (!value) {
      const place = findCountry(reading?.country ?? defaultCountry ?? countryOf(locale), locale);
      setProblem(phoneProblem(reading, place?.name, words) ?? words.enterFirst(label));
      root.current?.querySelector<HTMLElement>("input[type=tel]")?.focus();
      return;
    }
    setBusy(by);
    setProblem(null);
    try {
      await onSend(value, by);
      setWay(by);
      setCode("");
      setLeft(wait);
      announce(by === "text" ? words.codeSent : words.codeCalling);
      if (step !== "code") go("code");
    } catch (error) {
      setProblem(reason(error, words.notSent));
    } finally {
      setBusy(null);
    }
  };
  const check = async (typed: string) => {
    setBusy("check");
    setProblem(null);
    try {
      if (!(await onCheck(value, typed))) throw new Error();
      go("done");
      announce(words.nowVerified);
      onVerified?.(value);
    } catch (error) {
      setCode("");
      setProblem(reason(error, words.wrongCode));
      wrong.current = true;
    } finally {
      setBusy(null);
    }
  };

  const shown = (
    <span className="font-semibold whitespace-nowrap tabular-nums">
      {formatPhone(value, { words })}
    </span>
  );
  return (
    <div ref={root} className={cn("w-full max-w-md min-w-0", className)}>
      <div
        key={step}
        className="flex animate-enter flex-col items-start gap-4 reduced-motion:animate-none"
      >
        {step === "number" && (
          <>
            <Field label={label} description={description} error={problem} className="w-full">
              <PhoneInput
                value={value}
                onValueChange={(next, read) => {
                  setValue(next);
                  setReading(read);
                  setProblem(null);
                }}
                defaultCountry={defaultCountry}
                countries={countries}
                suggested={suggested}
                mark={mark}
              />
            </Field>
            <div className="flex flex-wrap gap-2">
              {ways.map((each, index) => (
                <Button
                  key={each}
                  variant={index === 0 ? "primary" : "ghost"}
                  loading={busy === each}
                  onClick={() => send(each)}
                >
                  {each === "text" ? words.textMe : words.callMe}
                </Button>
              ))}
            </div>
          </>
        )}
        {step === "code" && (
          <>
            <p className="flex items-start gap-2 type-body-01 text-text-primary">
              <Icon
                icon={way === "text" ? ChatText : PhoneCall}
                size="md"
                className="h-lh shrink-0 text-text-secondary"
              />
              <span>
                {withNode(way === "text" ? words.sentTo : words.calling, shown)}{" "}
                <button
                  type="button"
                  aria-label={words.changeNumber}
                  disabled={busy !== null}
                  onClick={() => go("number")}
                  className="cursor-pointer rounded-[2px] font-medium text-link-text underline-offset-[0.2em] outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {words.change}
                </button>
              </span>
            </p>
            <Field label={words.code} error={problem}>
              <OneTimeCode
                length={codeLength}
                groupSize={codeLength === 6 ? 3 : undefined}
                value={code}
                onValueChange={(next) => {
                  setCode(next);
                  if (next) setProblem(null);
                }}
                onValueComplete={(next) => check(next)}
                disabled={busy === "check"}
              />
            </Field>
            <div className="flex min-h-control-md flex-wrap items-center gap-x-1 gap-y-2">
              {busy === "check" ? (
                <InlineMessage state="saving">{words.checking}</InlineMessage>
              ) : left > 0 ? (
                <p className="type-body-compact-01 text-text-secondary tabular-nums">
                  {words.askAgainIn(clock(left))}
                </p>
              ) : (
                ways.map((each) => (
                  <Button
                    key={each}
                    size="sm"
                    variant="secondary"
                    loading={busy === each}
                    startIcon={<Icon icon={each === "text" ? ArrowClockwise : PhoneCall} />}
                    onClick={() => send(each)}
                  >
                    {each === "text" ? words.sendAgain : words.callMe}
                  </Button>
                ))
              )}
            </div>
          </>
        )}
        {step === "done" && (
          <div
            data-done=""
            tabIndex={-1}
            className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-container border border-border-subtle-01 bg-layer-01 px-4 py-3 outline-none"
          >
            <Icon
              icon={SealCheck}
              size={24}
              weight="fill"
              className="shrink-0 animate-pop text-support-success-icon reduced-motion:animate-none"
            />
            <div className="min-w-0 flex-1">
              <p className="type-body-compact-01 text-text-primary">{shown}</p>
              <p className="type-helper-01 text-text-secondary">{words.verified(label)}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => go("number")}>
              {words.change}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
