import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { type ReactElement, type ReactNode, useId } from "react";
import { ErrorText } from "../field/field";
import { fieldWords } from "../field/words";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";

export interface FieldsetProps extends Omit<BaseFieldset.Root.Props, "className"> {
  /** Names the group, in Title Case: "Home Address", "Shift Pattern". */
  legend: ReactNode;
  /** Help for the whole group, in a full sentence. */
  description?: ReactNode;
  /** An error for the whole group, such as "Choose at least one day." */
  error?: ReactNode;
  /** Hides the legend but keeps it for screen readers. */
  hideLegend?: boolean;
  /**
   * `section` has a heading above several fields. `field` looks like a Field, for one answer
   * that takes more than one control: a photo with its buttons, or hours and minutes.
   * @default "section"
   */
  size?: "section" | "field";
  /** Shows "(Optional)" after the legend. */
  optional?: boolean;
  /** @default "(Optional)" */
  optionalText?: string;
  className?: string;
}

/**
 * Groups related fields under one name, such as the parts of an address. Disabling the
 * fieldset disables every field inside it.
 */
export function Fieldset({
  legend,
  description,
  error,
  hideLegend = false,
  size = "section",
  optional = false,
  optionalText,
  className,
  children,
  ...rest
}: FieldsetProps): ReactElement {
  const words = useWords("field", fieldWords);
  const small = size === "field";
  const descriptionId = useId();
  const errorId = useId();
  const describedBy = [description ? descriptionId : null, error ? errorId : null]
    .filter(Boolean)
    .join(" ");
  return (
    <BaseFieldset.Root
      {...rest}
      aria-describedby={describedBy || undefined}
      data-vera-fieldset=""
      className={cn(
        "m-0 flex min-w-0 flex-col border-0 p-0",
        small ? "gap-1.5" : "gap-4",
        className,
      )}
    >
      <div className={cn("flex flex-col", small ? "gap-1.5" : "gap-1", hideLegend && "sr-only")}>
        <BaseFieldset.Legend
          data-vera-legend=""
          className={cn(
            "text-field-label",
            small ? "type-label-01 font-medium" : "type-heading-compact-01",
          )}
        >
          {legend}
          {optional && (
            <span className="ms-1 font-normal text-field-optional">
              {optionalText ?? words.optional}
            </span>
          )}
        </BaseFieldset.Legend>
        {description && (
          <p id={descriptionId} className="type-helper-01 text-field-description">
            {description}
          </p>
        )}
      </div>
      {children}
      {error ? <ErrorText id={errorId}>{error}</ErrorText> : null}
    </BaseFieldset.Root>
  );
}
