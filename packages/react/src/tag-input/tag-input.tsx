import { Field as BaseField } from "@base-ui/react/field";
import { X } from "@phosphor-icons/react";
import {
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactElement,
  useId,
  useRef,
  useState,
} from "react";
import { ErrorText, useFieldContext } from "../field/field";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import {
  chipFieldClass,
  chipInputClass,
  chipRemoveClass,
  fieldChipClass,
  type InputSize,
  inputActionStyles,
  inputBoxStyles,
} from "../lib/input-styles";
import { useWords } from "../lib/use-words";
import { tagInputWords } from "./words";

export interface TagInputProps {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (tags: string[]) => void;
  /** Keys that turn the typed text into a tag. Pasted text splits on commas and new lines. @default ["Enter", ","] */
  separators?: readonly string[];
  /** The most tags allowed. */
  max?: number;
  /** Return an error to refuse a tag, such as "Enter a valid email address." */
  validate?: (tag: string, tags: readonly string[]) => string | undefined;
  /** Allow the same tag twice. @default false */
  allowDuplicates?: boolean;
  placeholder?: string;
  /** @default "md" */
  size?: InputSize;
  disabled?: boolean;
  /** Each tag is sent with the form under this name. */
  name?: string;
  id?: string;
  "aria-label"?: string;
  /** @default (tag) => `Remove ${tag}` */
  removeLabel?: (tag: string) => string;
  className?: string;
}

/**
 * Free-text values that become tags, such as email addresses, skills or vehicle numbers. Type
 * and press Enter or a comma; Backspace in an empty field removes the last tag. Changes are
 * read out to screen readers.
 */
export function TagInput({
  value,
  defaultValue = [],
  onValueChange,
  separators = ["Enter", ","],
  max,
  validate,
  allowDuplicates = false,
  placeholder,
  size = "md",
  disabled = false,
  name,
  id,
  "aria-label": ariaLabel,
  removeLabel,
  className,
}: TagInputProps): ReactElement {
  const words = useWords("tagInput", tagInputWords);
  const field = useFieldContext();
  const [inner, setInner] = useState<string[]>(defaultValue);
  const tags = value ?? inner;
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const [announcement, setAnnouncement] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const box = inputBoxStyles({ size });

  const commit = (next: string[], spoken: string) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
    setAnnouncement(spoken);
  };

  const add = (raw: string[]): boolean => {
    let next = [...tags];
    const added: string[] = [];
    for (const piece of raw) {
      const tag = piece.trim();
      if (!tag) continue;
      if (max !== undefined && next.length >= max) {
        setError(words.tooMany(max));
        break;
      }
      if (!allowDuplicates && next.some((t) => t.toLowerCase() === tag.toLowerCase())) {
        setError(words.alreadyAdded(tag));
        continue;
      }
      const problem = validate?.(tag, next);
      if (problem) {
        setError(problem);
        continue;
      }
      next = [...next, tag];
      added.push(tag);
    }
    if (added.length === 0) return false;
    setError(undefined);
    commit(next, words.added(added.join(", ")));
    return true;
  };

  const remove = (index: number) => {
    const tag = tags[index];
    if (tag === undefined) return;
    commit(
      tags.filter((_, i) => i !== index),
      words.removed(tag),
    );
    setError(undefined);
    inputRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (separators.includes(event.key) && text.trim()) {
      event.preventDefault();
      if (add([text])) setText("");
    } else if (event.key === "Enter" && !text.trim()) {
      // An empty Enter should not submit the form by surprise while adding tags.
      if (tags.length > 0) event.preventDefault();
    } else if (event.key === "Backspace" && text === "" && tags.length > 0) {
      event.preventDefault();
      remove(tags.length - 1);
    }
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text");
    if (!/[,\n]/.test(pasted)) return;
    event.preventDefault();
    add(pasted.split(/[,\n]/));
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-1">
      {/* biome-ignore lint/a11y/noStaticElementInteractions: clicking the box focuses its input, as a text field would. */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the input itself takes the keyboard. */}
      <div
        onClick={(event) => {
          if (event.target === event.currentTarget) inputRef.current?.focus();
        }}
        className={cn(box.box(), chipFieldClass, "cursor-text flex-wrap gap-1", className)}
      >
        {tags.length > 0 && (
          <ul className="contents">
            {tags.map((tag, index) => (
              <li
                // Tags can repeat when duplicates are allowed, so position is part of the key.
                // biome-ignore lint/suspicious/noArrayIndexKey: removing re-keys the rest, which is fine here.
                key={`${tag}-${index}`}
                className={cn(fieldChipClass, "max-w-full animate-pop reduced-motion:animate-none")}
              >
                <span className="truncate">{tag}</span>
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={(removeLabel ?? words.remove)(tag)}
                  onClick={() => remove(index)}
                  className={cn(inputActionStyles({ size: "sm" }), chipRemoveClass)}
                >
                  <Icon icon={X} weight="bold" />
                </button>
                {name && <input type="hidden" name={name} value={tag} />}
              </li>
            ))}
          </ul>
        )}
        <BaseField.Control
          ref={inputRef}
          id={id}
          aria-label={ariaLabel}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          aria-required={field.required || undefined}
          disabled={disabled}
          value={text}
          placeholder={tags.length === 0 ? placeholder : " "}
          onValueChange={(next) => {
            setText(next);
            if (error) setError(undefined);
          }}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={() => {
            if (text.trim() && add([text])) setText("");
          }}
          enterKeyHint="enter"
          className={cn(
            box.input(),
            tags.length > 0 ? chipInputClass : "h-5 ps-1.75 pointer-coarse:h-6",
          )}
        />
      </div>
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </div>
  );
}
