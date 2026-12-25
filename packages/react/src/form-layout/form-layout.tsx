import { createContext, type ReactElement, type ReactNode, useContext, useId } from "react";
import { cn } from "../lib/cn";

export type FormSectionPlacement = "beside" | "above";

const Placement = createContext<FormSectionPlacement>("beside");

export interface FormLayoutProps {
  /** Form Sections. */
  children: ReactNode;
  /**
   * Where each section says what it is about. `beside` keeps the words in their own column next
   * to the fields, and moves them above when there is no room. @default "beside"
   */
  sectionTitle?: FormSectionPlacement;
  className?: string;
}

/**
 * The sections of a long form, one under the other. People read down one column of fields, and
 * the names of the sections stand beside it like the margin notes of a book.
 */
export function FormLayout({
  children,
  sectionTitle = "beside",
  className,
}: FormLayoutProps): ReactElement {
  return (
    <Placement.Provider value={sectionTitle}>
      <div className={cn("@container flex min-w-0 flex-col", className)}>{children}</div>
    </Placement.Provider>
  );
}

export interface FormSectionProps {
  /** Names the section, in Title Case: "Pay Details". */
  title: string;
  /** Why you ask, or what happens with the answers, in one or two sentences. */
  description?: ReactNode;
  /** Beside the title: a Lozenge, or a button that fills the section in for people. */
  extra?: ReactNode;
  /** Fields. Put short ones that belong together in a Form Row. */
  children: ReactNode;
  /** To link to it, from On This Page for example. */
  id?: string;
  /** @default 2 */
  headingLevel?: 2 | 3 | 4;
  /** Lets a table, or Repeating Rows, use the whole width under the title. */
  wide?: boolean;
  className?: string;
}

/** One part of a Form Layout: a title, a short explanation and its fields. */
export function FormSection({
  title,
  description,
  extra,
  children,
  id,
  headingLevel = 2,
  wide = false,
  className,
}: FormSectionProps): ReactElement {
  const beside = useContext(Placement) === "beside" && !wide;
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={cn(
        "group/section grid min-w-0 grid-cols-1 gap-x-10 gap-y-4 border-t border-form-section-divider py-8 first:border-t-0 first:pt-0 last:pb-0 compact:py-6",
        beside && "@3xl:grid-cols-[minmax(12rem,16rem)_minmax(0,1fr)]",
        className,
      )}
    >
      <div className="relative min-w-0">
        {/* Shows which part of a long form people are in. */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0.5 -start-3 w-[3px] origin-top scale-y-0 rounded-full bg-form-section-marker opacity-0 transition-[scale,opacity] duration-moderate-01 ease-productive-standard group-focus-within/section:scale-y-100 group-focus-within/section:opacity-100 reduced-motion:transition-none"
        />
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Heading id={titleId} className="m-0 type-heading-02 text-form-section-title">
            {title}
          </Heading>
          {extra}
        </div>
        {description && (
          <div
            className={cn(
              "mt-1 max-w-[40rem] type-body-compact-01 text-form-section-text",
              beside && "@3xl:max-w-none",
            )}
          >
            {description}
          </div>
        )}
      </div>
      <div className={cn("flex min-w-0 flex-col gap-5 compact:gap-4", !wide && "max-w-[36rem]")}>
        {children}
      </div>
    </section>
  );
}

export interface FormRowProps {
  /** Two or three short fields that belong together: a first and a last name, a start and an end. */
  children: ReactNode;
  /** How many fields stand beside each other while there is room. @default 2 */
  columns?: 2 | 3;
  className?: string;
}

/**
 * Puts short fields side by side, because they are one answer in parts. They stand under each
 * other again when there is no room. Fields that are not related stay in one column.
 */
export function FormRow({ children, columns = 2, className }: FormRowProps): ReactElement {
  return (
    <div className="@container min-w-0">
      <div
        className={cn(
          "grid grid-cols-1 items-start gap-x-4 gap-y-5 compact:gap-y-4",
          columns === 2 ? "@sm:grid-cols-2" : "@md:grid-cols-3",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
