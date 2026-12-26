import { Check } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { EmptyValue, FormattedValue } from "../formatted-value/formatted-value";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { resolveLocale } from "../lib/locale";
import { NavAnchor } from "../lib/nav-link";
import { type DateValue, formatExact, isDayOnly, readDate } from "../lib/time";
import { useWords } from "../lib/use-words";
import { Lozenge } from "../lozenge/lozenge";
import { limitFor, METER_ICONS, METER_TEXT, Meter } from "../meter/meter";
import { Person } from "../person/person";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { ProgressBar } from "../progress-bar/progress-bar";
import { RelativeTime } from "../relative-time/relative-time";
import { SearchHighlight } from "../search-highlight/search-highlight";
import { SensitiveValue } from "../sensitive-value/sensitive-value";
import { Sparkline } from "../sparkline/sparkline";
import { Tag, tagColorFor } from "../tag/tag";
import { Trend } from "../trend/trend";
import type { DataTableColumn } from "./types";
import { cellValue, choicesOf, isEmpty, labelFor, numberFormat, typeOf } from "./values";
import { cellWords } from "./words";

export interface DataCellProps<Row> {
  column: DataTableColumn<Row>;
  row: Row;
  /** Marks these words in text. */
  query?: string;
  /** Lets long text run onto more lines instead of ending in "…". */
  wrap?: boolean;
}

const link = [
  "rounded-[2px] text-table-link underline-offset-[0.2em] hover:underline",
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
].join(" ");

/** "Dec 27, 2026". The exact time, with its UTC offset, is in the tooltip and for screen readers. */
function ShortDate({ date }: { date: DateValue }): ReactElement {
  const { locale, timeZone } = useFormat();
  const plain = isDayOnly(date);
  const when = readDate(date);
  if (Number.isNaN(when.getTime())) return <EmptyValue />;
  const exact = formatExact(date, locale, timeZone);
  return (
    <time
      dateTime={plain ? date : when.toISOString()}
      {...hint(plain ? undefined : exact)}
      className="block truncate tabular-nums"
    >
      {new Intl.DateTimeFormat(resolveLocale(locale), {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: plain ? "UTC" : timeZone,
      }).format(when)}
      {!plain && <span className="sr-only select-none"> ({exact})</span>}
    </time>
  );
}

const SHOWN_TAGS = 2;

function Tags({ labels, wrap, header }: { labels: string[]; wrap: boolean; header: string }) {
  const words = useWords("cells", cellWords);
  const shown = wrap ? labels : labels.slice(0, labels.length > SHOWN_TAGS + 1 ? 1 : SHOWN_TAGS);
  const rest = labels.slice(shown.length);
  const draw = (label: string) => (
    <Tag key={label} size="sm" color={tagColorFor(label)} className="min-w-0">
      {label}
    </Tag>
  );
  return (
    <span className={cn("flex min-w-0 items-center gap-1", wrap && "flex-wrap")}>
      {shown.map(draw)}
      {rest.length > 0 && (
        <Popover>
          <PopoverTrigger
            aria-label={words.moreIn(rest.length, header)}
            className="h-5 shrink-0 cursor-pointer rounded-chip px-1.5 type-label-01 text-table-text-muted tabular-nums outline-none hover:bg-chip-background focus-visible:outline-2 focus-visible:outline-focus"
          >
            +{rest.length}
          </PopoverTrigger>
          <PopoverContent width="auto" title={header} className="max-w-72">
            <span className="flex flex-wrap gap-1">{labels.map(draw)}</span>
          </PopoverContent>
        </Popover>
      )}
    </span>
  );
}

/**
 * One value drawn the right way for its column's type: amounts line up by their digits, people
 * have their picture, statuses keep their color, and nothing shows a dash read as "Not set".
 */
export function DataCell<Row>({
  column,
  row,
  query,
  wrap = false,
}: DataCellProps<Row>): ReactElement {
  const settings = useFormat();
  const words = useWords("cells", cellWords);
  if (column.cell) return <>{column.cell(row)}</>;
  const value = cellValue(column, row);
  const type = typeOf(column);
  const href = column.href?.(row);

  if (type === "person") {
    return (
      <Person
        size="sm"
        name={value as string | null}
        image={column.image?.(row)}
        description={column.description?.(row)}
        href={href}
      />
    );
  }
  if (type === "sensitive") {
    if (isEmpty(value) && !column.load) return <EmptyValue />;
    const load = column.load;
    return (
      <SensitiveValue
        label={column.header}
        value={column.load ? undefined : (value as ReactNode)}
        load={load ? () => load(row) : undefined}
      />
    );
  }
  if (isEmpty(value)) return <EmptyValue />;

  switch (type) {
    case "number":
    case "money":
    case "percent":
    case "unit": {
      if (column.trend)
        return (
          <Trend
            change={Number(value)}
            goodWhen={column.trend}
            size="sm"
            decimals={column.format?.decimals}
          />
        );
      const number = (
        <span className="block truncate">
          <FormattedValue
            value={Number(value)}
            {...numberFormat(column, row)}
            interactive={false}
          />
        </span>
      );
      if (column.history)
        return (
          <span className="flex w-full items-center justify-between gap-2.5">
            <Sparkline
              values={column.history(row)}
              label={words.recentValues(column.header)}
              format={numberFormat(column, row)}
              width={64}
              height={20}
              className="shrink-0"
            />
            {number}
          </span>
        );
      if (column.meter) {
        const { max } = column.meter;
        const limits =
          typeof column.meter.limits === "function"
            ? column.meter.limits(row)
            : column.meter.limits;
        const crossed = limitFor(Number(value), limits);
        const sign = crossed && METER_ICONS[crossed.tone];
        return (
          <span className="flex w-full items-center justify-between gap-2.5">
            <Meter
              value={Number(value)}
              max={typeof max === "function" ? max(row) : max}
              label={column.header}
              limits={limits}
              hideLabel
              size="md"
              className="w-16 shrink-0"
            />
            <span className="flex min-w-0 items-center gap-1">
              {sign && (
                <Icon
                  icon={sign}
                  size="sm"
                  weight="fill"
                  label={crossed.label}
                  className={cn("shrink-0", METER_TEXT[crossed.tone])}
                />
              )}
              {number}
            </span>
          </span>
        );
      }
      return number;
    }
    case "date":
      return (column.dateFormat ?? "short") === "short" ? (
        <ShortDate date={value as DateValue} />
      ) : (
        <RelativeTime
          date={value as DateValue}
          format={column.dateFormat as "auto"}
          interactive={false}
        />
      );
    case "status": {
      const option = column.options?.find((each) => each.value === String(value));
      return (
        <Lozenge tone={option?.tone} icon={option?.icon}>
          {option?.label ?? String(value)}
        </Lozenge>
      );
    }
    case "tags":
      return (
        <Tags
          labels={choicesOf(column, row).map((each) => labelFor(column, each, settings))}
          wrap={wrap}
          header={column.header}
        />
      );
    case "progress":
      return (
        <span className="flex w-full items-center gap-2">
          <ProgressBar
            value={Number(value)}
            label={column.header}
            hideLabel
            showValue={false}
            size="sm"
            className="min-w-10 flex-1"
          />
          <span className="w-9 shrink-0 text-end tabular-nums">{Math.round(Number(value))}%</span>
        </span>
      );
    case "boolean":
      return value ? (
        <span className="flex items-center gap-1.5">
          <Icon icon={Check} size="sm" weight="bold" className="text-support-success-icon" />
          {labelFor(column, "true", settings)}
        </span>
      ) : (
        <span className="text-table-text-muted">{labelFor(column, "false", settings)}</span>
      );
    default: {
      const description = column.description?.(row);
      const text = (
        <SearchHighlight
          text={choicesOf(column, row)
            .map((each) => labelFor(column, each, settings))
            .join(", ")}
          query={query}
        />
      );
      const to = href ?? (type === "link" ? String(value) : undefined);
      const line = cn("min-w-0", wrap ? "break-words whitespace-pre-line" : "truncate");
      return (
        <span className="flex min-w-0 flex-col">
          {to ? (
            <NavAnchor href={to} className={cn(link, line, "max-w-full self-start")}>
              {text}
            </NavAnchor>
          ) : (
            <span className={line}>{text}</span>
          )}
          {description && (
            <span className={cn("type-helper-01 text-table-text-muted", line)}>{description}</span>
          )}
        </span>
      );
    }
  }
}
