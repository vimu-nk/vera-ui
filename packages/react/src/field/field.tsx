import { Field as BaseField } from "@base-ui/react/field";
import { WarningCircle } from "@phosphor-icons/react";
import { createContext, type ReactElement, type ReactNode, useContext } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { fieldWords } from "./words";

/** Messages for the browser's built-in checks, keyed by the ValidityState flag. */
export type FieldMessages = Partial<
  Record<
    | "valueMissing"
    | "typeMismatch"
    | "patternMismatch"
    | "tooShort"
    | "tooLong"
    | "rangeUnderflow"
    | "rangeOverflow"
    | "stepMismatch"
    | "badInput",
    ReactNode
  >
>;

interface FieldContextValue {
  /** The field must be filled in. Inputs inside pick this up for their `required` attribute. */
  required?: boolean;
  /** The label, when it is plain text. For parts with several boxes that each need a name. */
  label?: string;
}

const FieldContext = createContext<FieldContextValue>({});

/** Set by Form so its Fields follow its validation mode. */
export const FormModeContext = createContext<BaseField.Root.Props["validationMode"]>(undefined);

/** Read by Vera inputs, so `<Field required>` also marks the control as required. */
export function useFieldContext(): FieldContextValue {
  return useContext(FieldContext);
}

export interface FieldProps extends Omit<BaseField.Root.Props, "className" | "children"> {
  /** What to enter, in Title Case: "Employee ID", "Due Date". */
  label?: ReactNode;
  /** Hides the label but keeps it for screen readers. Use only when the context names the field. */
  hideLabel?: boolean;
  /** Help in a full sentence, shown under the label: "Use the ID on the badge." */
  description?: ReactNode;
  /**
   * An error to show now, for example from the server: "This ID is already taken."
   * Marks the field as invalid. Leave it out to show errors from `validate` and the browser.
   */
  error?: ReactNode;
  /** Marks the control as required and shows a red star after the label. */
  required?: boolean;
  /** Shows "(Optional)" after the label. Mark optional fields when most fields are required. */
  optional?: boolean;
  /** @default "(Optional)" */
  optionalText?: string;
  /**
   * Your own words for the browser's checks, which otherwise use the browser's wording. By
   * default an empty required field says "Employee ID is required." (from a text label).
   */
  messages?: FieldMessages;
  className?: string;
  /** The control: a Text Input, Select, Number Input and so on. */
  children: ReactNode;
}

/**
 * Gives a control its label, help text and error message, and links them for screen readers.
 * Errors show with an icon, not color alone. By default the field checks itself when it
 * loses focus inside a Form.
 */
export function Field({
  label,
  hideLabel = false,
  description,
  error,
  required = false,
  optional = false,
  optionalText,
  messages,
  invalid,
  validationMode,
  className,
  children,
  ...rest
}: FieldProps): ReactElement {
  const words = useWords("field", fieldWords);
  const formMode = useContext(FormModeContext);
  return (
    <FieldContext.Provider
      value={{ required, label: typeof label === "string" ? label : undefined }}
    >
      <BaseField.Root
        {...rest}
        invalid={error ? true : invalid}
        // Outside a Form, check when leaving the field, like inside one.
        validationMode={validationMode ?? formMode ?? "onBlur"}
        data-vera-field=""
        className={cn("flex min-w-0 flex-col gap-1.5", className)}
      >
        {label !== undefined && (
          <FieldLabel
            required={required}
            optional={optional}
            optionalText={optionalText}
            hidden={hideLabel}
          >
            {label}
          </FieldLabel>
        )}
        {description !== undefined && <FieldDescription>{description}</FieldDescription>}
        {children}
        <FieldError
          messages={{
            valueMissing: typeof label === "string" ? words.required(label) : undefined,
            ...messages,
          }}
        >
          {error}
        </FieldError>
      </BaseField.Root>
    </FieldContext.Provider>
  );
}

export interface FieldLabelProps extends Omit<BaseField.Label.Props, "className"> {
  className?: string;
  required?: boolean;
  optional?: boolean;
  optionalText?: string;
  hidden?: boolean;
}

/** The label of a Field. Use it when you build a field by hand. */
export function FieldLabel({
  required,
  optional,
  optionalText,
  hidden,
  className,
  children,
  ...rest
}: FieldLabelProps): ReactElement {
  const words = useWords("field", fieldWords);
  return (
    <BaseField.Label
      {...rest}
      data-vera-field-label=""
      className={cn(
        "w-fit type-label-01 font-medium text-field-label data-[disabled]:text-input-text-disabled",
        hidden && "sr-only",
        className,
      )}
    >
      {children}
      {required && (
        <span aria-hidden="true" className="ms-0.5 text-field-required">
          *
        </span>
      )}
      {optional && !required && (
        <span className="ms-1 font-normal text-field-optional">
          {optionalText ?? words.optional}
        </span>
      )}
    </BaseField.Label>
  );
}

/** Help text under the label, read out with the control. */
export function FieldDescription({
  className,
  ...rest
}: Omit<BaseField.Description.Props, "className"> & { className?: string }): ReactElement {
  return (
    <BaseField.Description
      {...rest}
      className={cn("type-helper-01 text-field-description", className)}
    />
  );
}

/**
 * The error line. With children it always shows them; without, it shows the message from
 * `validate` or the browser when the field is invalid.
 */
export function FieldError({
  children,
  messages,
  className,
}: {
  children?: ReactNode;
  /** Your own wording for the browser's checks. */
  messages?: FieldMessages;
  className?: string;
}): ReactElement {
  const forced = children !== undefined && children !== null && children !== false;
  return (
    <BaseField.Error
      match={forced ? true : undefined}
      data-vera-field-error=""
      className={cn(
        "flex items-start gap-1.5 type-helper-01 text-field-error",
        "transition-[opacity,translate] duration-fast-02 ease-productive-enter",
        "data-[starting-style]:-translate-y-0.5 data-[starting-style]:opacity-0 reduced-motion:data-[starting-style]:translate-y-0",
        className,
      )}
      // Base UI hands over the words to show, also those a Form got from the server.
      render={({ children: found, ...props }) => (
        <div {...props}>
          <Icon
            icon={WarningCircle}
            size="sm"
            weight="fill"
            className="mt-px shrink-0 text-field-error-icon"
          />
          <span>
            {forced ? (
              children
            ) : (
              <BaseField.Validity>
                {(state) => {
                  // Your own wording for a failed browser check, when there is one.
                  for (const [flag, text] of Object.entries(messages ?? {})) {
                    if (text !== undefined && state.validity[flag as keyof typeof state.validity])
                      return text;
                  }
                  return found;
                }}
              </BaseField.Validity>
            )}
          </span>
        </div>
      )}
    />
  );
}

/** An error line for groups that are not inside a Field, such as a Checkbox Group. */
export function ErrorText({
  id,
  children,
  className,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}): ReactElement {
  return (
    <p
      id={id}
      data-vera-field-error=""
      className={cn("flex items-start gap-1.5 type-helper-01 text-field-error", className)}
    >
      <Icon
        icon={WarningCircle}
        size="sm"
        weight="fill"
        className="mt-px shrink-0 text-field-error-icon"
      />
      <span>{children}</span>
    </p>
  );
}
