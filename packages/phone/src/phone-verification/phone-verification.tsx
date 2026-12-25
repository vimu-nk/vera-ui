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
import { cn, resolveLocale } from "@vera-ui/react/kit";
import { type ReactElement, useEffect, useRef, useState } from "react";
import { countryOf, findCountry } from "../lib/countries";
import { formatPhone, type PhoneReading, phoneProblem } from "../lib/read-phone";
import { PhoneInput } from "../phone-input/phone-input";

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
  className?: string;
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const words = (error: unknown, otherwise: string) =>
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
  label = "Mobile Number",
  description,
  ways = ["text"],
  codeLength = 6,
  wait = 30,
  defaultCountry,
  countries,
  suggested,
  className,
}: PhoneVerificationProps): ReactElement {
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

  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => {
      setLeft(left - 1);
      if (left === 1) announce("You can ask for a new code now.");
    }, 1000);
    return () => clearTimeout(timer);
  }, [left]);

  // Each step starts at its first control, so nobody has to look for it.
  useEffect(() => {
    if (!moved.current) return;
    const first = step === "done" ? "[data-done]" : "input:not([type=hidden])";
    root.current?.querySelector<HTMLElement>(first)?.focus();
  }, [step]);
  const go = (next: typeof step) => {
    moved.current = true;
    setProblem(null);
    setStep(next);
  };

  const send = async (by: CodeWay) => {
    if (!value) {
      const place = findCountry(reading?.country ?? defaultCountry ?? countryOf(locale), locale);
      setProblem(phoneProblem(reading, place?.name) ?? `Enter your ${label.toLowerCase()} first.`);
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
      announce(by === "text" ? "We sent you a code." : "We are calling you with a code.");
      if (step !== "code") go("code");
    } catch (error) {
      setProblem(words(error, "The code didn't go out. Try again in a moment."));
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
      announce("Your number is verified.");
      onVerified?.(value);
    } catch (error) {
      setCode("");
      setProblem(words(error, "That code isn't right. Check the newest message and try again."));
      requestAnimationFrame(() =>
        root.current?.querySelector<HTMLElement>("input:not([type=hidden])")?.focus(),
      );
    } finally {
      setBusy(null);
    }
  };

  const shown = (
    <span className="font-semibold whitespace-nowrap tabular-nums">{formatPhone(value)}</span>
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
                  {each === "text" ? "Text Me a Code" : "Call Me Instead"}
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
                className="mt-0.5 shrink-0 text-text-secondary"
              />
              <span>
                {way === "text" ? "We sent a code to " : "We are calling "}
                {shown}.
              </span>
            </p>
            <Field label="Code" error={problem}>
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
                <InlineMessage state="saving">Checking the code…</InlineMessage>
              ) : left > 0 ? (
                <p className="type-body-compact-01 text-text-secondary tabular-nums">
                  Nothing yet? You can ask again in {clock(left)}.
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
                    {each === "text" ? "Send a New Code" : "Call Me Instead"}
                  </Button>
                ))
              )}
              {busy !== "check" && (
                <Button size="sm" variant="ghost" onClick={() => go("number")}>
                  Change Number
                </Button>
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
              <p className="type-helper-01 text-text-secondary">{label}, verified</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => go("number")}>
              Change
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
