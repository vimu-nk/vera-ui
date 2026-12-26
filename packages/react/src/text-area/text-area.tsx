import { Field as BaseField } from "@base-ui/react/field";
import {
  type ChangeEvent,
  type ReactElement,
  type Ref,
  type TextareaHTMLAttributes,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useFieldContext } from "../field/field";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { mergeRefs } from "../lib/refs";
import { useWords } from "../lib/use-words";
import { textAreaWords } from "./words";

export interface TextAreaProps
  extends Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    "className" | "value" | "defaultValue"
  > {
  value?: string;
  defaultValue?: string;
  /** Called with the new text as it changes. */
  onValueChange?: (value: string) => void;
  /** Rows shown when empty. @default 3 */
  rows?: number;
  /** Grows with the text up to `maxRows`, then scrolls. @default true */
  autoGrow?: boolean;
  /** How many lines it grows to before it scrolls. @default 10 */
  maxRows?: number;
  /**
   * A soft limit. Shows how many characters are left, and how many too many once over, without
   * cutting text off mid-sentence. Check the limit in the Field's `validate` too.
   */
  maxCount?: number;
  className?: string;
  ref?: Ref<HTMLTextAreaElement>;
}

/**
 * Multi-line text, such as notes or a reason for a change. Grows as you type. With `maxCount`
 * it counts characters left and tells screen readers once typing pauses.
 */
export function TextArea({
  rows = 3,
  autoGrow = true,
  maxRows = 10,
  maxCount,
  value,
  defaultValue,
  onValueChange,
  onChange,
  required,
  className,
  ref,
  ...rest
}: TextAreaProps): ReactElement {
  const write = useCount();
  const words = useWords("textArea", textAreaWords);
  const field = useFieldContext();
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const countId = useId();
  const [length, setLength] = useState(() => (value ?? defaultValue ?? "").length);
  const current = value !== undefined ? value.length : length;
  const [spoken, setSpoken] = useState("");

  const fit = useCallback(() => {
    const area = areaRef.current;
    if (!area || !autoGrow) return;
    const style = getComputedStyle(area);
    const line = Number.parseFloat(style.lineHeight) || 20;
    const padding = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom);
    const borders =
      Number.parseFloat(style.borderTopWidth) + Number.parseFloat(style.borderBottomWidth);
    const max = line * maxRows + padding + borders;
    area.style.height = "auto";
    const needed = area.scrollHeight + borders;
    area.style.height = `${Math.min(needed, max)}px`;
    area.style.overflowY = needed > max ? "auto" : "hidden";
  }, [autoGrow, maxRows]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: refit whenever the text changes.
  useLayoutEffect(fit, [fit, current]);

  const left = maxCount !== undefined ? maxCount - current : 0;
  const countText =
    maxCount === undefined
      ? ""
      : left >= 0
        ? words.left(left, write(left))
        : words.tooMany(-left, write(-left));

  // Screen readers hear the count once typing pauses, not on every key.
  useEffect(() => {
    if (maxCount === undefined) return;
    const timer = window.setTimeout(() => setSpoken(countText), 900);
    return () => window.clearTimeout(timer);
  }, [countText, maxCount]);

  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <BaseField.Control
        render={<textarea rows={rows} />}
        {...(rest as BaseField.Control.Props)}
        ref={mergeRefs(areaRef, ref) as Ref<HTMLInputElement>}
        value={value}
        defaultValue={defaultValue}
        required={required ?? field.required}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          const text = event.currentTarget.value;
          setLength(text.length);
          onValueChange?.(text);
          onChange?.(event as unknown as ChangeEvent<HTMLTextAreaElement>);
        }}
        className={cn(
          "block w-full min-w-0 rounded-input border border-input-border bg-input-background px-3 py-1.5",
          "type-body-01 text-input-text pointer-coarse:type-body-02 placeholder:text-input-placeholder",
          "transition-[background-color,border-color] duration-fast-02 ease-productive-standard",
          "hover:border-input-border-hover hover:bg-input-background-hover",
          "outline-none focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus",
          "data-[invalid]:border-input-border-invalid",
          "disabled:cursor-not-allowed disabled:border-input-border-disabled disabled:bg-input-background-disabled disabled:text-input-text-disabled",
          autoGrow ? "resize-none" : "resize-y",
          maxCount !== undefined && left < 0 && "border-input-border-invalid",
        )}
      />
      {maxCount !== undefined && (
        <>
          <p
            id={countId}
            className={cn(
              "self-end type-helper-01 tabular-nums",
              left < 0 ? "font-medium text-field-error" : "text-field-description",
            )}
          >
            {countText}
          </p>
          <span className="sr-only" aria-live="polite">
            {spoken}
          </span>
        </>
      )}
    </div>
  );
}
