import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { CaretRight, WarningCircle } from "@phosphor-icons/react";
import { createContext, type ReactElement, type ReactNode, useContext } from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { caretMotion, panelMotion } from "../lib/panel";

const Look = createContext<{ headingLevel: 2 | 3 | 4 | 5; boxed: boolean }>({
  headingLevel: 3,
  boxed: false,
});

export interface AccordionProps {
  /** AccordionItem elements. */
  children: ReactNode;
  /** Lets several sections stay open. @default true */
  multiple?: boolean;
  /** The `value` of each section open at first. */
  defaultValue?: string[];
  value?: string[];
  onValueChange?: (value: string[]) => void;
  /** `boxed` draws the border of a Container around it. @default "plain" */
  variant?: "plain" | "boxed";
  /** The heading level of every title, so they fit the page's outline. @default 3 */
  headingLevel?: 2 | 3 | 4 | 5;
  className?: string;
}

/**
 * Sections that open and close, for content people only sometimes need. Several can be open,
 * because closing one behind people's back makes them lose their place. The browser's own Find
 * opens a closed section when the words are inside it.
 */
export function Accordion({
  children,
  multiple = true,
  defaultValue,
  value,
  onValueChange,
  variant = "plain",
  headingLevel = 3,
  className,
}: AccordionProps): ReactElement {
  const boxed = variant === "boxed";
  return (
    <Look.Provider value={{ headingLevel, boxed }}>
      <BaseAccordion.Root
        multiple={multiple}
        defaultValue={defaultValue}
        value={value}
        onValueChange={onValueChange ? (next) => onValueChange(next as string[]) : undefined}
        hiddenUntilFound
        className={cn(
          "w-full min-w-0",
          boxed
            ? "overflow-clip rounded-box border border-box-border bg-box-background"
            : "border-y border-accordion-divider",
          className,
        )}
      >
        {children}
      </BaseAccordion.Root>
    </Look.Provider>
  );
}

export interface AccordionItemProps {
  /** Identifies the section. */
  value: string;
  /** In Title Case. Says what is inside, so people know whether to open it. */
  title: ReactNode;
  /** A quiet line under the title. */
  description?: ReactNode;
  /** What is set inside, shown at the end while it is closed: "Monthly, bank transfer". */
  summary?: ReactNode;
  icon?: IconComponent;
  /**
   * Something inside needs fixing. Shows in the title, open or closed. Open the section too, by
   * adding its `value` to the Accordion's.
   */
  error?: string;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}

/** One section of an Accordion. */
export function AccordionItem({
  value,
  title,
  description,
  summary,
  icon,
  error,
  disabled,
  children,
  className,
}: AccordionItemProps): ReactElement {
  const { headingLevel, boxed } = useContext(Look);
  const Heading = `h${headingLevel}` as const;
  const pad = boxed ? "px-4 compact:px-3" : "px-2";
  return (
    <BaseAccordion.Item
      value={value}
      disabled={disabled}
      className={cn("border-b border-accordion-divider last:border-b-0", className)}
    >
      <BaseAccordion.Header render={<Heading />}>
        <BaseAccordion.Trigger
          className={cn(
            "group/section flex w-full cursor-pointer items-center gap-2.5 py-3 text-start compact:py-2",
            pad,
            "transition-colors duration-fast-02 hover:bg-accordion-background-hover",
            "outline-none focus-visible:relative focus-visible:z-1 focus-visible:rounded-accordion focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
            "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:hover:bg-transparent",
          )}
        >
          <span
            className={cn(
              caretMotion,
              "text-accordion-icon group-data-[panel-open]/section:rotate-90",
            )}
          >
            <Icon icon={CaretRight} size="sm" weight="bold" />
          </span>
          {icon && <Icon icon={icon} className="shrink-0 text-accordion-icon" />}
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="type-heading-compact-01 text-accordion-title">{title}</span>
            {error ? (
              <span className="mt-0.5 flex items-center gap-1 type-helper-01 text-accordion-error">
                <Icon
                  icon={WarningCircle}
                  size={14}
                  weight="fill"
                  className="shrink-0 text-accordion-error-icon"
                />
                {error}
              </span>
            ) : (
              description && (
                <span className="mt-0.5 type-helper-01 text-accordion-description">
                  {description}
                </span>
              )
            )}
          </span>
          {summary && (
            <span className="max-w-[45%] shrink-0 truncate type-body-compact-01 text-accordion-summary transition-opacity duration-moderate-01 group-data-[panel-open]/section:opacity-0">
              {summary}
            </span>
          )}
        </BaseAccordion.Trigger>
      </BaseAccordion.Header>
      <BaseAccordion.Panel className={cn(panelMotion, "h-(--accordion-panel-height)")}>
        <div
          className={cn(
            "pt-1 pb-4 type-body-01 text-accordion-content",
            // Lines up with the title, past the caret.
            boxed ? "ps-10.5 pe-4 compact:ps-9.5" : "ps-8.5 pe-2",
          )}
        >
          {children}
        </div>
      </BaseAccordion.Panel>
    </BaseAccordion.Item>
  );
}
