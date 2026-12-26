import { Check, Circle, Eye, EyeSlash, WarningCircle } from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  type ReactElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { inputActionStyles } from "../lib/input-styles";
import { mergeRefs } from "../lib/refs";
import { useWords } from "../lib/use-words";
import { TextInput, type TextInputProps } from "../text-input/text-input";
import { Tooltip } from "../tooltip/tooltip";
import { passwordInputWords } from "./words";

/** One rule a new password must meet, shown as a line that checks when it is met. */
export interface PasswordRequirement {
  /** Shown in the list, as a short phrase: "At least 12 characters". */
  label: string;
  /** Says whether a password follows the rule. */
  test: (password: string) => boolean;
}

type Words = typeof passwordInputWords;
/** The ready-made rules without a label of their own. They follow the language of the app. */
const BUILT_IN = new WeakMap<PasswordRequirement, (words: Words) => string>();
const builtIn = (
  label: string | undefined,
  write: (words: Words) => string,
  test: PasswordRequirement["test"],
): PasswordRequirement => {
  const rule = { label: label ?? write(passwordInputWords), test };
  if (label === undefined) BUILT_IN.set(rule, write);
  return rule;
};

/** Ready-made rules. Combine them, or write your own `{ label, test }`. */
export const passwordRules = {
  minLength: (n: number, label?: string): PasswordRequirement =>
    builtIn(
      label,
      (words) => words.minLength(n),
      (p) => [...p].length >= n,
    ),
  upperAndLower: (label?: string): PasswordRequirement =>
    builtIn(
      label,
      (words) => words.upperAndLower,
      (p) => /\p{Lu}/u.test(p) && /\p{Ll}/u.test(p),
    ),
  number: (label?: string): PasswordRequirement =>
    builtIn(
      label,
      (words) => words.number,
      (p) => /\d/.test(p),
    ),
  symbol: (label?: string): PasswordRequirement =>
    builtIn(
      label,
      (words) => words.symbol,
      (p) => /[^\p{L}\p{N}\s]/u.test(p),
    ),
  notContaining: (words: readonly string[], label: string): PasswordRequirement => ({
    label,
    test: (p) => !words.some((w) => w && p.toLowerCase().includes(w.toLowerCase())),
  }),
};

/**
 * The default rule: length only. Current guidance (NIST SP 800-63B) says length protects best
 * and forced mixes of symbols make people write passwords down; apps that must follow a
 * stricter policy pass their own list.
 */
export const defaultPasswordRequirements: readonly PasswordRequirement[] = [
  passwordRules.minLength(12),
];

export type PasswordStrength = 0 | 1 | 2 | 3 | 4;

const COMMON = [
  "password",
  "qwerty",
  "123456",
  "letmein",
  "welcome",
  "admin",
  "iloveyou",
  "abc123",
];

/**
 * A quick guess at how hard a password is to guess, from 0 (empty or very weak) to 4. It rewards
 * length and variety and punishes common passwords, repeats and runs such as "abcd" or "1234".
 * For a stronger check, pass a function that calls a library such as zxcvbn.
 */
export function estimatePasswordStrength(password: string): PasswordStrength {
  if (!password) return 0;
  const length = [...password].length;
  const lower = password.toLowerCase();
  let score = length >= 16 ? 3 : length >= 12 ? 2 : length >= 8 ? 1 : 0;
  const kinds = [/\p{Ll}/u, /\p{Lu}/u, /\d/, /[^\p{L}\p{N}]/u].filter((r) =>
    r.test(password),
  ).length;
  if (kinds >= 3) score += 1;
  if (COMMON.some((w) => lower.includes(w))) score -= 2;
  if (/(.)\1{2,}/.test(password)) score -= 1;
  if (/(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf)/.test(lower)) score -= 1;
  if (new Set(password).size <= 3) score = 0;
  return Math.max(length > 0 ? 1 : 0, Math.min(4, score)) as PasswordStrength;
}

export interface PasswordInputProps extends Omit<TextInputProps, "type" | "endSlot" | "clearable"> {
  /** "current-password" to sign in, "new-password" to set one, so password managers help. @default "current-password" */
  autoComplete?: "current-password" | "new-password" | "one-time-code" | "off";
  /** Warns when Caps Lock is on while typing. @default true */
  capsLockWarning?: boolean;
  /** @default "Caps Lock is on." */
  capsLockText?: string;
  /** @default "Show Password" */
  showLabel?: string;
  /** @default "Hide Password" */
  hideLabel?: string;
  /**
   * Shows a strength bar under the field, for choosing a new password. `true` uses Vera's
   * estimate; pass a function to use your own, such as zxcvbn. @default false
   */
  strength?: boolean | ((password: string) => PasswordStrength);
  /**
   * Rules shown as a checklist that checks as you type. Unmet rules stop the form from being
   * sent, with the first unmet rule as the message. @default none, or the length rule when
   * `strength` is on
   */
  requirements?: readonly PasswordRequirement[];
  /** Words for strength 1 to 4. @default ["Weak", "Fair", "Good", "Strong"] */
  strengthLabels?: readonly [string, string, string, string];
  /** @default (rule) => `Your password needs: ${rule.toLowerCase()}.` */
  requirementText?: (rule: string) => string;
}

const STRENGTH_COLOR = [
  "",
  "bg-support-danger-bg-bold",
  "bg-support-warning-bg-bold",
  "bg-support-success-bg-bold",
  "bg-support-success-bg-bold",
];

/**
 * A password field with a button to show what you typed, which cuts sign-in mistakes on
 * phones. Warns when Caps Lock is on.
 */
export function PasswordInput({
  autoComplete = "current-password",
  capsLockWarning = true,
  capsLockText,
  showLabel: ownShow,
  hideLabel: ownHide,
  size = "md",
  id,
  disabled,
  onKeyDown,
  onKeyUp,
  onBlur,
  onChange,
  strength = false,
  requirements: requirementsProp,
  strengthLabels,
  requirementText: ownText,
  ref,
  ...rest
}: PasswordInputProps): ReactElement {
  const words = useWords("passwordInput", passwordInputWords);
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const showLabel = ownShow ?? words.show;
  const label = visible ? (ownHide ?? words.hide) : showLabel;
  const requirementText = ownText ?? words.needs;
  const inputRef = useRef<HTMLInputElement>(null);
  const [password, setPassword] = useState(String(rest.value ?? rest.defaultValue ?? ""));
  const current = rest.value !== undefined ? String(rest.value) : password;
  const requirements = requirementsProp ?? (strength ? defaultPasswordRequirements : []);
  const met = requirements.map((rule) => rule.test(current));
  const nameOf = (rule: PasswordRequirement) => BUILT_IN.get(rule)?.(words) ?? rule.label;
  const score: PasswordStrength = !strength
    ? 0
    : typeof strength === "function"
      ? strength(current)
      : estimatePasswordStrength(current);
  const scoreLabel =
    score > 0
      ? (strengthLabels ?? [words.weak, words.fair, words.good, words.strong])[score - 1]
      : "";

  // Unmet rules block sending the form, with the first unmet rule as the message.
  const unmet = requirements.find((_, i) => !met[i]);
  const firstUnmet = unmet && nameOf(unmet);
  useEffect(() => {
    inputRef.current?.setCustomValidity(current && firstUnmet ? requirementText(firstUnmet) : "");
  }, [current, firstUnmet, requirementText]);

  // Say the strength after a pause in typing, not on every key.
  const [announced, setAnnounced] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setAnnounced(scoreLabel ? words.strength(scoreLabel) : ""), 900);
    return () => clearTimeout(timer);
  }, [scoreLabel, words]);
  const listId = useMemo(() => `${inputId}-rules`, [inputId]);

  const readCapsLock = (event: KeyboardEvent<HTMLInputElement>) => {
    if (capsLockWarning) setCapsLock(event.getModifierState("CapsLock"));
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-1">
      <TextInput
        {...rest}
        id={inputId}
        ref={mergeRefs(inputRef, ref)}
        size={size}
        disabled={disabled}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        autoCapitalize="off"
        spellCheck={false}
        onKeyDown={(event) => {
          readCapsLock(event);
          onKeyDown?.(event);
        }}
        onKeyUp={(event) => {
          readCapsLock(event);
          onKeyUp?.(event);
        }}
        onBlur={(event) => {
          setCapsLock(false);
          onBlur?.(event);
        }}
        onChange={(event) => {
          setPassword(event.currentTarget.value);
          onChange?.(event);
        }}
        endSlot={
          <Tooltip content={label}>
            <button
              type="button"
              aria-label={showLabel}
              aria-pressed={visible}
              aria-controls={inputId}
              disabled={disabled}
              onClick={() => setVisible((value) => !value)}
              className={cn(inputActionStyles({ size }), "-me-1")}
            >
              <Icon icon={visible ? EyeSlash : Eye} />
            </button>
          </Tooltip>
        }
      />
      {strength && (
        <div className="mt-1 flex items-center gap-3">
          <div aria-hidden="true" className="flex flex-1 gap-1">
            {[1, 2, 3, 4].map((n) => (
              <span
                key={n}
                className={cn(
                  "h-1 flex-1 rounded-full bg-support-neutral-bg-subtle transition-colors duration-moderate-01",
                  n <= score && STRENGTH_COLOR[score],
                )}
              />
            ))}
          </div>
          <span aria-hidden="true" className="w-14 type-label-01 text-field-description">
            {scoreLabel}
          </span>
        </div>
      )}
      {requirements.length > 0 && (
        <ul
          id={listId}
          aria-label={words.requirements}
          className="m-0 flex list-none flex-col gap-1 p-0"
        >
          {requirements.map((rule, i) => (
            <li
              key={rule.label}
              className={cn(
                "flex items-center gap-1.5 type-helper-01",
                met[i] ? "text-support-success-text" : "text-field-description",
              )}
            >
              <Icon
                icon={met[i] ? Check : Circle}
                size="sm"
                weight={met[i] ? "bold" : "regular"}
                className="shrink-0"
              />
              {nameOf(rule)}
              <span className="sr-only">{met[i] ? words.met : words.notMet}</span>
            </li>
          ))}
        </ul>
      )}
      <span role="status" className="sr-only">
        {announced}
      </span>
      <p role="status" className="type-helper-01 text-field-description empty:hidden">
        {capsLock ? (
          <span className="flex items-center gap-1.5">
            <Icon
              icon={WarningCircle}
              size="sm"
              weight="fill"
              className="shrink-0 text-support-warning-icon"
            />
            {capsLockText ?? words.capsLock}
          </span>
        ) : null}
      </p>
    </div>
  );
}
