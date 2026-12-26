import { Form as BaseForm } from "@base-ui/react/form";
import { WarningCircle } from "@phosphor-icons/react";
import {
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { FormModeContext } from "../field/field";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { errorSummaryWords } from "./words";

export interface ErrorSummaryItem {
  /** The id of the control to jump to. */
  id: string;
  /** The field's label, such as "Employee ID". */
  label: string;
  /** The error, such as "Enter an employee ID." */
  message: string;
}

export interface ErrorSummaryProps {
  /** What is left to fix, in the order of the page. */
  errors: readonly ErrorSummaryItem[];
  /** @default "Fix 2 Problems to Continue" */
  title?: ReactNode;
  className?: string;
  /** Focus the summary when it appears, so keyboard and screen reader users hear it first. @default true */
  autoFocus?: boolean;
  /** Focus moves to the summary again whenever this value changes, such as a submit count. */
  focusKey?: unknown;
}

/**
 * Lists a form's errors at the top after a failed submit, each a link that jumps to its
 * field. Long forms on phones need it most: the first error may be far off screen.
 */
export function ErrorSummary({
  errors,
  title,
  className,
  autoFocus = true,
  focusKey,
}: ErrorSummaryProps): ReactElement | null {
  const words = useWords("errorSummary", errorSummaryWords);
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const count = errors.length;
  const hasErrors = count > 0;
  // Focus when the summary first appears and on each new submit, not while errors get fixed.
  // biome-ignore lint/correctness/useExhaustiveDependencies: focusKey is the trigger on purpose.
  useEffect(() => {
    if (autoFocus && hasErrors) ref.current?.focus();
  }, [autoFocus, hasErrors, focusKey]);
  if (count === 0) return null;
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      aria-labelledby={titleId}
      className={cn(
        "flex gap-3 rounded-container border border-error-summary-border bg-error-summary-background p-4",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        "animate-enter reduced-motion:animate-none",
        className,
      )}
    >
      <Icon
        icon={WarningCircle}
        size="md"
        weight="fill"
        className="shrink-0 text-error-summary-icon"
      />
      <div className="flex min-w-0 flex-col gap-2">
        <h2 id={titleId} className="type-heading-compact-01 text-error-summary-title">
          {title ?? words.title(count)}
        </h2>
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {errors.map((error) => (
            <li key={error.id} className="type-body-compact-01 text-error-summary-text">
              <a
                href={`#${error.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  focusControl(error.id);
                }}
                className="text-error-summary-link underline underline-offset-2 outline-none hover:decoration-2 focus-visible:rounded-tag focus-visible:outline-2 focus-visible:outline-focus"
              >
                {error.message}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function focusControl(id: string): void {
  const element = document.getElementById(id);
  if (!element) return;
  element.scrollIntoView({ block: "center", behavior: "smooth" });
  element.focus({ preventScroll: true });
}

/** Reads every invalid Vera Field in the form: its label, message and the control to focus. */
function collectErrors(form: HTMLFormElement): ErrorSummaryItem[] {
  const items: ErrorSummaryItem[] = [];
  const groups = form.querySelectorAll<HTMLElement>(
    "[data-vera-field][data-invalid], [data-vera-fieldset]",
  );
  for (const group of groups) {
    const message = (
      group.querySelector<HTMLElement>(":scope > [data-vera-field-error]")?.textContent ?? ""
    ).trim();
    if (!message) continue;
    const labelElement = group.querySelector<HTMLElement>(
      group.hasAttribute("data-vera-fieldset")
        ? ":scope > div > [data-vera-legend]"
        : "[data-vera-field-label]",
    );
    const htmlFor = labelElement instanceof HTMLLabelElement ? labelElement.htmlFor : "";
    const control =
      (htmlFor && document.getElementById(htmlFor)) ||
      group.querySelector<HTMLElement>(
        "[data-invalid]:is(input,textarea,button,[role=checkbox],[role=radio],[role=combobox],[tabindex]), input:not([type=hidden]), textarea, button, [role=checkbox], [role=radio], [tabindex='0']",
      );
    if (!control) continue;
    if (!control.id)
      control.id = `vera-field-${items.length}-${Math.random().toString(36).slice(2, 8)}`;
    items.push({ id: control.id, label: (labelElement?.textContent ?? "").trim(), message });
  }
  return items;
}

export interface FormProps extends Omit<BaseForm.Props, "className"> {
  className?: string;
  /**
   * When to check fields. "onBlur" checks a field when you leave it, then again as you fix it.
   * @default "onBlur"
   */
  validationMode?: BaseForm.Props["validationMode"];
  /** Show a list of errors at the top after a failed submit. @default true */
  errorSummary?: boolean;
  /** Title of the error list. Gets the number of errors. */
  errorSummaryTitle?: (count: number) => ReactNode;
}

/**
 * A form that checks its Fields, stops a submit while any is invalid, and then lists the
 * problems at the top with links to each field. Server errors go in `errors`, keyed by
 * field name.
 */
export function Form({
  validationMode = "onBlur",
  errorSummary = true,
  errorSummaryTitle,
  className,
  children,
  onSubmit,
  onSubmitCapture,
  onFormSubmit,
  ...rest
}: FormProps): ReactElement {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<ErrorSummaryItem[]>([]);
  const [submits, setSubmits] = useState(0);

  const scan = useCallback((onlyKnown: boolean) => {
    requestAnimationFrame(() => {
      const form = formRef.current;
      if (!form) return;
      const found = collectErrors(form);
      setErrors((previous) =>
        onlyKnown ? found.filter((item) => previous.some((p) => p.id === item.id)) : found,
      );
      if (!onlyKnown) setSubmits((value) => value + 1);
    });
  }, []);

  return (
    <BaseForm
      {...rest}
      ref={formRef}
      noValidate
      validationMode={validationMode}
      // Base UI stops an invalid submit before onSubmit, so look for errors in the capture phase.
      onSubmitCapture={(event) => {
        onSubmitCapture?.(event);
        if (errorSummary) scan(false);
      }}
      onSubmit={(event) => {
        // Only reached when every field is valid.
        setErrors([]);
        onSubmit?.(event);
      }}
      onFormSubmit={onFormSubmit}
      onBlurCapture={() => {
        if (errors.length > 0) scan(true);
      }}
      onChangeCapture={() => {
        if (errors.length > 0) scan(true);
      }}
      className={cn("flex flex-col gap-6", className)}
    >
      <FormModeContext.Provider value={validationMode}>
        {errorSummary && (
          <ErrorSummary
            errors={errors}
            focusKey={submits}
            title={errorSummaryTitle?.(errors.length)}
          />
        )}
        {children}
      </FormModeContext.Provider>
    </BaseForm>
  );
}
