import { CaretDown, CaretLeft, CaretRight, CaretUp } from "@phosphor-icons/react";
import { startOfMonth } from "date-fns";
import {
  createContext,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  type ChevronProps,
  type ClassNames,
  DayPicker,
  type DayPickerProps,
  type MonthCaptionProps,
} from "react-day-picker";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { inputActionStyles } from "../lib/input-styles";
import { firstWeekday, resolveLocale } from "../lib/locale";
import { useWords } from "../lib/use-words";
import { calendarWords } from "./words";

/** Vera's look for every part of the calendar grid. Exported so apps can extend it. */
export const calendarClassNames: Partial<ClassNames> = {
  root: "relative w-fit select-none",
  months: "relative flex flex-col gap-6 md:flex-row",
  month: "flex flex-col gap-2",
  nav: "absolute inset-x-0 top-0 z-10 flex h-8 items-center justify-between pointer-events-none",
  button_previous: cn(
    inputActionStyles({ size: "lg" }),
    "size-8 pointer-events-auto aria-disabled:cursor-not-allowed aria-disabled:opacity-40",
  ),
  button_next: cn(
    inputActionStyles({ size: "lg" }),
    "size-8 pointer-events-auto aria-disabled:cursor-not-allowed aria-disabled:opacity-40",
  ),
  chevron: "size-icon-sm",
  month_caption: "flex h-8 items-center justify-center",
  caption_label: "flex items-center gap-1 type-heading-compact-01 text-calendar-caption",
  dropdowns: "flex items-center gap-1",
  month_grid: "border-collapse",
  weekdays: "flex",
  weekday:
    "flex size-9 items-center justify-center type-label-01 font-normal text-calendar-weekday pointer-coarse:size-10",
  weeks: "",
  week: "mt-0.5 flex",
  week_number_header: "size-9 type-label-01 font-normal text-calendar-weekday",
  week_number: "flex size-9 items-center justify-center type-label-01 text-calendar-weekday",
  day: "relative size-9 p-0 text-center pointer-coarse:size-10",
  day_button: cn(
    "relative inline-flex size-full cursor-pointer items-center justify-center rounded-calendar",
    "type-body-compact-01 tabular-nums text-calendar-day-text",
    "transition-colors duration-fast-01 hover:bg-calendar-day-hover",
    "outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus",
    "disabled:cursor-not-allowed disabled:hover:bg-transparent",
  ),
  // Today gets a dot under the number as well as color, so it reads without color too. When
  // today is also selected, the number and dot turn white on the selected fill.
  today: cn(
    "[&>button]:font-semibold [&:not([data-selected])>button]:text-calendar-today",
    "[&>button]:after:absolute [&>button]:after:bottom-1 [&>button]:after:size-1 [&>button]:after:rounded-full [&>button]:after:bg-current [&>button]:after:content-['']",
  ),
  selected: cn(
    "[&>button]:bg-calendar-day-selected [&>button]:font-semibold [&>button]:text-calendar-day-selected-text",
    "[&>button]:hover:bg-calendar-day-selected",
  ),
  range_start: "rounded-s-calendar bg-calendar-range",
  range_end: "rounded-e-calendar bg-calendar-range",
  range_middle: cn(
    "bg-calendar-range [&>button]:!bg-transparent [&>button]:!font-normal [&>button]:!text-calendar-range-text",
    "[&>button]:hover:!bg-calendar-day-hover",
  ),
  // A chosen day keeps its own text color, or it can't be read on the filled background.
  outside: "[&:not([data-selected])>button]:text-calendar-outside-text",
  disabled: "[&:not([data-selected])>button]:text-calendar-disabled-text [&>button]:line-through",
  hidden: "invisible",
  footer: "mt-3",
};

function Chevron({ orientation, className }: ChevronProps): ReactElement {
  const icon =
    orientation === "left"
      ? CaretLeft
      : orientation === "right"
        ? CaretRight
        : orientation === "up"
          ? CaretUp
          : CaretDown;
  return (
    <Icon icon={icon} size={orientation === "down" ? 12 : 16} weight="bold" className={className} />
  );
}

/** Months and days in the app's language. */
function dateWriter(locale: string) {
  const write = (options: Intl.DateTimeFormatOptions) => {
    const format = new Intl.DateTimeFormat(locale, options);
    return (date: Date) => format.format(date);
  };
  return {
    month: write({ month: "long" }),
    shortMonth: write({ month: "short" }),
    monthYear: write({ month: "long", year: "numeric" }),
    weekday: write({ weekday: "short" }),
    longWeekday: write({ weekday: "long" }),
    day: write({ weekday: "long", day: "numeric", month: "long", year: "numeric" }),
  };
}

type CalendarView = "days" | "months" | "years";

/** How many years one page of the year view shows: 4 columns by 5 rows. */
const YEARS_PER_PAGE = 20;
const pageOf = (year: number) => Math.floor(year / YEARS_PER_PAGE) * YEARS_PER_PAGE;
const LEVEL: Record<CalendarView, number> = { days: 0, months: 1, years: 2 };

const ViewContext = createContext<((view: CalendarView) => void) | null>(null);

const captionButtonClass = cn(
  "inline-flex h-8 cursor-pointer items-center gap-1 rounded-control px-2",
  "type-heading-compact-01 text-calendar-caption",
  "transition-colors duration-fast-01 hover:bg-calendar-day-hover",
  "outline-none focus-visible:outline-2 focus-visible:outline-focus",
);

function CaptionButton({
  label,
  onClick,
  children,
}: {
  /** Contains the visible text. */
  label: string;
  onClick: () => void;
  children: string;
}): ReactElement {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={captionButtonClass}>
      {children}
      <Icon icon={CaretDown} size={12} weight="bold" className="text-input-icon" />
    </button>
  );
}

/** The caption in day view: the month and the year each open their own view in the card. */
function PickerCaption({ calendarMonth, displayIndex, children, ...rest }: MonthCaptionProps) {
  const words = useWords("calendar", calendarWords);
  const setView = useContext(ViewContext);
  const { locale } = useFormat();
  const write = useMemo(() => dateWriter(resolveLocale(locale)), [locale]);
  const month = write.month(calendarMonth.date);
  const year = String(calendarMonth.date.getFullYear());
  return (
    <div {...rest}>
      <div className="flex items-center gap-1">
        <CaptionButton label={words.chooseMonth(month)} onClick={() => setView?.("months")}>
          {month}
        </CaptionButton>
        <CaptionButton label={words.chooseYear(year)} onClick={() => setView?.("years")}>
          {year}
        </CaptionButton>
      </div>
    </div>
  );
}

type PickerItem = {
  key: number;
  label: string;
  name: string;
  disabled: boolean;
  selected: boolean;
  current: boolean;
};

/** The month or year view: a header with arrows, then a grid of buttons. Arrow keys move. */
function ViewPanel({
  title,
  titleAction,
  previous,
  next,
  previousLabel,
  nextLabel,
  groupLabel,
  items,
  columns,
  onPick,
  onClose,
  motion,
}: {
  title: string;
  titleAction?: { label: string; onClick: () => void };
  previous?: () => void;
  next?: () => void;
  previousLabel: string;
  nextLabel: string;
  groupLabel: string;
  items: PickerItem[];
  columns: 3 | 4;
  onPick: (key: number) => void;
  onClose: () => void;
  motion: string;
}): ReactElement {
  const onGridKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button")];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const step: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: columns,
      ArrowUp: -columns,
    };
    let to: number | undefined;
    if (event.key in step) to = at + (step[event.key] as number);
    else if (event.key === "Home") to = 0;
    else if (event.key === "End") to = buttons.length - 1;
    if (to === undefined) return;
    event.preventDefault();
    const target = buttons[to];
    if (target && !target.disabled) target.focus();
  };
  const hasTabStop = items.some((item) => item.selected && !item.disabled);
  const firstEnabled = items.findIndex((item) => !item.disabled);
  const nav = calendarClassNames.button_previous as string;
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Escape here only steps back to the day view.
    <div
      data-vera-calendar-view=""
      className={cn("absolute inset-0 flex flex-col gap-2", motion)}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="flex h-8 items-center justify-between">
        <button
          type="button"
          aria-label={previousLabel}
          disabled={!previous}
          onClick={previous}
          className={cn(nav, "disabled:cursor-not-allowed disabled:opacity-40")}
        >
          <Chevron orientation="left" className="size-icon-sm" />
        </button>
        {titleAction ? (
          <button
            type="button"
            aria-label={titleAction.label}
            onClick={titleAction.onClick}
            className={captionButtonClass}
          >
            {title}
            <Icon icon={CaretDown} size={12} weight="bold" className="text-input-icon" />
          </button>
        ) : (
          <span className="type-heading-compact-01 tabular-nums text-calendar-caption">
            {title}
          </span>
        )}
        <button
          type="button"
          aria-label={nextLabel}
          disabled={!next}
          onClick={next}
          className={cn(nav, "disabled:cursor-not-allowed disabled:opacity-40")}
        >
          <Chevron orientation="right" className="size-icon-sm" />
        </button>
      </div>
      {/* biome-ignore lint/a11y/useSemanticElements: a group of buttons, not form fields. */}
      <div
        role="group"
        aria-label={groupLabel}
        onKeyDown={onGridKey}
        className={cn(
          "grid flex-1 items-center gap-x-1",
          columns === 3 ? "grid-cols-3 grid-rows-4" : "grid-cols-4 grid-rows-5",
        )}
      >
        {items.map((item, index) => (
          <button
            key={item.key}
            type="button"
            aria-label={item.name}
            aria-current={item.current ? "date" : undefined}
            aria-pressed={item.selected}
            data-selected={item.selected || undefined}
            disabled={item.disabled}
            tabIndex={
              (hasTabStop ? item.selected && !item.disabled : index === firstEnabled) ? 0 : -1
            }
            onClick={() => onPick(item.key)}
            className={cn(
              "h-9 cursor-pointer rounded-calendar type-body-compact-01 tabular-nums text-calendar-day-text",
              "transition-colors duration-fast-01 hover:bg-calendar-day-hover",
              "outline-none focus-visible:outline-2 focus-visible:outline-focus",
              "disabled:cursor-not-allowed disabled:text-calendar-disabled-text disabled:hover:bg-transparent",
              item.current && "font-semibold text-calendar-today",
              item.selected &&
                "bg-calendar-day-selected font-semibold text-calendar-day-selected-text hover:bg-calendar-day-selected",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export type CalendarProps = DayPickerProps;

/**
 * A month grid for picking a day, several days or a range. Arrow keys move by day, Page Up
 * and Down by month. Built on react-day-picker, so every DayPicker option works.
 *
 * With `captionLayout="dropdown"` (one month shown), the month and year in the caption open
 * a month view and a year view inside the same card, in pages of 20 years, so far-off dates
 * such as a date of birth take three clicks. Escape steps back to the days.
 */
export function Calendar({
  className,
  classNames,
  components,
  labels,
  showOutsideDays = true,
  fixedWeeks = true,
  captionLayout,
  numberOfMonths,
  month: monthProp,
  defaultMonth,
  onMonthChange,
  formatters,
  startMonth,
  endMonth,
  ...rest
}: CalendarProps): ReactElement {
  const words = useWords("calendar", calendarWords);
  const settings = useFormat();
  const locale = resolveLocale(settings.locale);
  const write = useMemo(() => dateWriter(locale), [locale]);
  const pickers = Boolean(captionLayout?.startsWith("dropdown")) && (numberOfMonths ?? 1) === 1;
  const [innerMonth, setInnerMonth] = useState(() =>
    startOfMonth(monthProp ?? defaultMonth ?? new Date()),
  );
  const month = monthProp ?? innerMonth;
  const goTo = (next: Date) => {
    setInnerMonth(next);
    onMonthChange?.(next);
  };
  const [view, setViewState] = useState<CalendarView>("days");
  const [motion, setMotion] = useState("");
  const [viewYear, setViewYear] = useState(month.getFullYear());
  const [page, setPage] = useState(pageOf(month.getFullYear()));
  const rootRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const setView = (next: CalendarView) => {
    if (next === view) return;
    moved.current = true;
    setMotion(
      LEVEL[next] > LEVEL[view]
        ? "animate-zoom-out reduced-motion:animate-none"
        : "animate-zoom-in reduced-motion:animate-none",
    );
    if (view === "days") setViewYear(month.getFullYear());
    if (next === "years") setPage(pageOf(view === "days" ? month.getFullYear() : viewYear));
    setViewState(next);
  };

  // Move focus into the view that just opened, so keyboard and screen reader users follow it.
  useEffect(() => {
    if (!moved.current) return;
    const root = rootRef.current;
    const target =
      view === "days"
        ? root?.querySelector<HTMLElement>(
            "[data-selected]:not([data-outside]) button, [data-today]:not([data-outside]) button, td:not([data-outside]) button:not([disabled])",
          )
        : root?.querySelector<HTMLElement>("[data-vera-calendar-view] [tabindex='0']");
    target?.focus();
  }, [view]);

  const minYear = startMonth?.getFullYear() ?? -Infinity;
  const maxYear = endMonth?.getFullYear() ?? Infinity;
  const monthOutside = (year: number, index: number) =>
    (startMonth && new Date(year, index + 1, 0) < startMonth) ||
    (endMonth && new Date(year, index, 1) > startOfMonth(endMonth));
  const today = new Date();

  let panel: ReactNode = null;
  if (pickers && view === "months") {
    panel = (
      <ViewPanel
        motion={motion}
        title={String(viewYear)}
        titleAction={{ label: words.chooseYear(String(viewYear)), onClick: () => setView("years") }}
        previous={viewYear > minYear ? () => setViewYear(viewYear - 1) : undefined}
        next={viewYear < maxYear ? () => setViewYear(viewYear + 1) : undefined}
        previousLabel={words.previousYear}
        nextLabel={words.nextYear}
        groupLabel={words.monthsIn(String(viewYear))}
        columns={3}
        items={Array.from({ length: 12 }, (_, index) => {
          const date = new Date(viewYear, index, 1);
          return {
            key: index,
            label: write.shortMonth(date),
            name: write.monthYear(date),
            disabled: Boolean(monthOutside(viewYear, index)),
            selected: viewYear === month.getFullYear() && index === month.getMonth(),
            current: viewYear === today.getFullYear() && index === today.getMonth(),
          };
        })}
        onPick={(index) => {
          goTo(new Date(viewYear, index, 1));
          setView("days");
        }}
        onClose={() => setView("days")}
      />
    );
  } else if (pickers && view === "years") {
    const last = page + YEARS_PER_PAGE - 1;
    panel = (
      <ViewPanel
        motion={motion}
        title={`${page}–${last}`}
        previous={page > minYear ? () => setPage(page - YEARS_PER_PAGE) : undefined}
        next={last < maxYear ? () => setPage(page + YEARS_PER_PAGE) : undefined}
        previousLabel={words.previousYears(YEARS_PER_PAGE)}
        nextLabel={words.nextYears(YEARS_PER_PAGE)}
        groupLabel={words.yearsFromTo(String(page), String(last))}
        columns={4}
        items={Array.from({ length: YEARS_PER_PAGE }, (_, index) => {
          const year = page + index;
          return {
            key: year,
            label: String(year),
            name: String(year),
            disabled: year < minYear || year > maxYear,
            selected: year === viewYear,
            current: year === today.getFullYear(),
          };
        })}
        onPick={(year) => {
          setViewYear(year);
          setView("months");
        }}
        onClose={() => setView("days")}
      />
    );
  }

  return (
    <div ref={rootRef} className={cn("relative w-fit", className)}>
      <ViewContext.Provider value={setView}>
        <div
          className={cn(panel && "invisible", !panel && moved.current && view === "days" && motion)}
        >
          <DayPicker
            weekStartsOn={firstWeekday(locale)}
            {...(rest as DayPickerProps)}
            numberOfMonths={numberOfMonths}
            month={month}
            onMonthChange={goTo}
            startMonth={startMonth}
            endMonth={endMonth}
            fixedWeeks={fixedWeeks}
            showOutsideDays={showOutsideDays}
            captionLayout="label"
            className="w-fit"
            classNames={{ ...calendarClassNames, ...classNames }}
            components={{
              Chevron,
              ...(pickers ? { MonthCaption: PickerCaption } : {}),
              ...components,
            }}
            formatters={{
              formatCaption: write.monthYear,
              formatWeekdayName: write.weekday,
              ...formatters,
            }}
            labels={{
              // The whole date, so the visible number is a word in the name (WCAG 2.5.3, label
              // in name) and voice control users can say "click 21".
              labelDayButton: (date, modifiers) =>
                words.day(write.day(date), Boolean(modifiers.today), Boolean(modifiers.selected)),
              labelPrevious: () => words.previousMonth,
              labelNext: () => words.nextMonth,
              labelWeekday: write.longWeekday,
              labelGrid: write.monthYear,
              ...labels,
            }}
          />
        </div>
      </ViewContext.Provider>
      {panel}
    </div>
  );
}
