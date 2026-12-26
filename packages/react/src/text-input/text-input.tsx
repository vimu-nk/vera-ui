import { Input as BaseInput } from "@base-ui/react/input";
import { X } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, type Ref, useRef, useState } from "react";
import { useFieldContext } from "../field/field";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { type InputSize, inputActionStyles, inputBoxStyles, inputWidth } from "../lib/input-styles";
import { mergeRefs, setNativeValue } from "../lib/refs";
import { Spinner } from "../lib/spinner";
import { useWords } from "../lib/use-words";
import { Tooltip } from "../tooltip/tooltip";
import { textInputWords } from "./words";

export interface TextInputProps extends Omit<BaseInput.Props, "className" | "size" | "prefix"> {
  /** 24, 32 or 40px tall. @default "md" */
  size?: InputSize;
  /** Text before the value, such as "$" or "https://". */
  prefix?: ReactNode;
  /** Text after the value, such as "kg" or ".com". */
  suffix?: ReactNode;
  /** An icon at the start, for example `<Icon icon={User} />`. */
  startIcon?: ReactNode;
  /** An icon at the end. */
  endIcon?: ReactNode;
  /** Shows a clear button while there is a value. */
  clearable?: boolean;
  /** Name of the clear button. @default "Clear" */
  clearLabel?: string;
  /** Called after the clear button empties the field. */
  onClear?: () => void;
  /** Shows a spinner at the end, such as while checking a value with the server. */
  loading?: boolean;
  /** Extra controls at the end of the box, such as a button that shows a password. */
  endSlot?: ReactNode;
  /** Classes for the outer box. */
  className?: string;
  /** Classes for the `<input>` itself. */
  inputClassName?: string;
  /**
   * The longest answer expected, in characters, such as 8 for a ZIP code. The field is sized
   * to fit it instead of filling its container. @default fills the container
   */
  width?: number;
  ref?: Ref<HTMLInputElement>;
}

/**
 * A single-line text field. Put it in a Field for its label, help and error. Units, icons, a
 * clear button and a loading spinner sit inside the same box.
 */
export function TextInput({
  size = "md",
  prefix,
  suffix,
  startIcon,
  endIcon,
  clearable = false,
  clearLabel,
  onClear,
  loading = false,
  endSlot,
  className,
  inputClassName,
  required,
  ref,
  value,
  defaultValue,
  onChange,
  disabled,
  readOnly,
  width,
  ...rest
}: TextInputProps): ReactElement {
  const field = useFieldContext();
  const inputRef = useRef<HTMLInputElement>(null);
  const [filled, setFilled] = useState(() => String(value ?? defaultValue ?? "").length > 0);
  const hasValue = value !== undefined ? String(value).length > 0 : filled;
  const styles = inputBoxStyles({ size });
  const sized = inputWidth(width);

  return (
    <div className={styles.box({ class: cn(sized.box, className) })}>
      {startIcon && <span className={styles.icon()}>{startIcon}</span>}
      {prefix && <span className={styles.affix({ class: "-me-1" })}>{prefix}</span>}
      <BaseInput
        {...rest}
        ref={mergeRefs(inputRef, ref)}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        readOnly={readOnly}
        required={required ?? field.required}
        aria-busy={loading || undefined}
        onChange={(event) => {
          setFilled(event.currentTarget.value.length > 0);
          onChange?.(event);
        }}
        style={sized.style}
        className={styles.input({ class: cn(sized.input, inputClassName) })}
      />
      {suffix && <span className={styles.affix({ class: "-ms-1" })}>{suffix}</span>}
      {loading && <Spinner className="size-icon-sm shrink-0 text-input-icon" />}
      {clearable && hasValue && !disabled && !readOnly && (
        <ClearButton
          size={size}
          label={clearLabel}
          onClear={() => {
            const input = inputRef.current;
            if (!input) return;
            setNativeValue(input, "");
            input.focus();
            onClear?.();
          }}
        />
      )}
      {endIcon && <span className={styles.icon()}>{endIcon}</span>}
      {endSlot}
    </div>
  );
}

/** The clear button used by Text Input, Search Input, Combobox and Tag Input. */
export function ClearButton({
  size = "md",
  label: given,
  onClear,
  className,
}: {
  size?: InputSize;
  label?: string;
  onClear: () => void;
  className?: string;
}): ReactElement {
  const words = useWords("textInput", textInputWords);
  const label = given ?? words.clear;
  return (
    <Tooltip content={label}>
      <button
        type="button"
        aria-label={label}
        onClick={onClear}
        // Keep focus in the input while clicking with a mouse.
        onMouseDown={(event) => event.preventDefault()}
        className={cn(inputActionStyles({ size }), "-me-1", className)}
      >
        <Icon icon={X} weight="bold" />
      </button>
    </Tooltip>
  );
}
