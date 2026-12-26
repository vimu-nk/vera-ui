import {
  type ComponentProps,
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { tableWords } from "./words";

type Density = "compact" | "standard" | "roomy";

const Look = createContext<{ density: Density }>({ density: "standard" });

const HEIGHT: Record<Density, string> = {
  compact: "h-row-compact",
  standard: "h-row-short compact:h-row-compact",
  roomy: "h-row-default compact:h-row-short",
};

export interface TableProps extends Omit<ComponentProps<"table">, "className"> {
  /** What it lists, in Title Case. Shown above it, unless `hideLabel`. */
  label: ReactNode;
  /** When a heading right above already says it. Screen readers still hear the label. */
  hideLabel?: boolean;
  /** 32, 40 or 48px rows. @default "standard" */
  density?: Density;
  /** A box around it. Turn off inside a Container or a Card. @default true */
  framed?: boolean;
  /** Keeps the header in view and scrolls the rows past this height. */
  maxHeight?: number | string;
  className?: string;
}

/**
 * A plain table for a small, fixed set of facts, such as fees by grade. No sorting, no paging,
 * very little code. When people need to search, filter or act on rows, use a Data Table.
 */
export function Table({
  label,
  hideLabel = false,
  density = "standard",
  framed = true,
  maxHeight,
  className,
  children,
  ...rest
}: TableProps): ReactElement {
  const words = useWords("table", tableWords);
  const box = useRef<HTMLElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () =>
      setScrolls(el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <Look.Provider value={{ density }}>
      <section
        ref={box}
        // Only a table that scrolls needs a stop for the keyboard.
        {...(scrolls
          ? {
              tabIndex: 0,
              "aria-label":
                typeof label === "string" ? words.scrollableNamed(label) : words.scrollable,
            }
          : {})}
        style={{ maxHeight }}
        className={cn(
          "min-w-0 overflow-auto outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
          framed && "rounded-table border border-table-border bg-table-background",
          className,
        )}
      >
        <table
          {...rest}
          className="w-full border-separate border-spacing-0 type-body-compact-01 text-table-text"
        >
          <caption
            className={cn(
              hideLabel
                ? "sr-only"
                : "border-b border-table-border px-3 py-2.5 text-start type-heading-compact-01 text-table-header-text-active",
            )}
          >
            {label}
          </caption>
          {children}
        </table>
      </section>
    </Look.Provider>
  );
}

export type TableHeadProps = ComponentProps<"thead">;

/** Holds the header row. Stays in view when the table has a `maxHeight`. */
export function TableHead({ className, ...rest }: TableHeadProps): ReactElement {
  return (
    <thead {...rest} className={cn("sticky top-0 z-1 bg-table-header-background", className)} />
  );
}

export type TableBodyProps = ComponentProps<"tbody">;

export function TableBody({ className, ...rest }: TableBodyProps): ReactElement {
  return (
    <tbody
      {...rest}
      className={cn(
        "[&>tr:hover]:bg-table-row-background-hover [&>tr:last-child>*]:border-b-0",
        className,
      )}
    />
  );
}

export type TableFootProps = ComponentProps<"tfoot">;

/** Totals along the bottom. */
export function TableFoot({ className, ...rest }: TableFootProps): ReactElement {
  return (
    <tfoot
      {...rest}
      className={cn(
        "bg-table-summary-background font-semibold [&>tr>*]:border-t [&>tr>*]:border-b-0 [&>tr>*]:border-table-border",
        className,
      )}
    />
  );
}

export type TableRowProps = ComponentProps<"tr">;

export function TableRow({ className, ...rest }: TableRowProps): ReactElement {
  return <tr {...rest} className={cn("transition-colors duration-fast-01", className)} />;
}

const ALIGN = { start: "text-start", center: "text-center", end: "text-end" } as const;

export interface TableHeaderCellProps extends Omit<ComponentProps<"th">, "align"> {
  /** `end` for numbers, so their digits line up. @default "start" */
  align?: keyof typeof ALIGN;
}

/** Names a column. With `scope="row"` it names a row instead. */
export function TableHeaderCell({
  align = "start",
  scope = "col",
  className,
  ...rest
}: TableHeaderCellProps): ReactElement {
  const { density } = useContext(Look);
  return (
    <th
      {...rest}
      scope={scope}
      className={cn(
        "border-b px-3",
        ALIGN[align],
        scope === "col"
          ? "h-10 border-table-border whitespace-nowrap type-label-01 font-medium text-table-header-text compact:h-8"
          : cn("border-table-divider py-1 font-medium text-table-text", HEIGHT[density]),
        className,
      )}
    />
  );
}

export interface TableCellProps extends Omit<ComponentProps<"td">, "align"> {
  /** `end` for numbers, so their digits line up. @default "start" */
  align?: keyof typeof ALIGN;
}

export function TableCell({ align = "start", className, ...rest }: TableCellProps): ReactElement {
  const { density } = useContext(Look);
  return (
    <td
      {...rest}
      className={cn(
        "border-b border-table-divider px-3 py-1",
        ALIGN[align],
        align === "end" && "tabular-nums",
        HEIGHT[density],
        className,
      )}
    />
  );
}
