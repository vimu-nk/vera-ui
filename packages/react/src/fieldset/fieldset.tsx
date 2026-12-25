import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { type ReactElement, type ReactNode, useId } from "react";
import { ErrorText } from "../field/field";
import { cn } from "../lib/cn";

export interface FieldsetProps extends Omit<BaseFieldset.Root.Props, "className"> {
  /** Names the group, in Title Case: "Home Address", "Shift Pattern". */
  legend: ReactNode;
  /** Help for the whole group, in a full sentence. */
  description?: ReactNode;
  /** An error for the whole group, such as "Choose at least one day." */
  error?: ReactNode;
  /** Hides the legend but keeps it for screen readers. */
  hideLegend?: boolean;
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
  className,
  children,
  ...rest
}: FieldsetProps): ReactElement {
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
      className={cn("m-0 flex min-w-0 flex-col gap-4 border-0 p-0", className)}
    >
      <div className={cn("flex flex-col gap-1", hideLegend && "sr-only")}>
        <BaseFieldset.Legend
          data-vera-legend=""
          className="type-heading-compact-01 text-field-label"
        >
          {legend}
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
