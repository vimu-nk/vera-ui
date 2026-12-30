import {
  Copy,
  Eraser,
  Moon,
  PaintBrush,
  Plus,
  Trash,
  UserCirclePlus,
  Warning,
  X,
} from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { capacityWords } from "../capacity-row/capacity-row";
import { capacityRowWords } from "../capacity-row/words";
import { DatePicker } from "../date-picker/date-picker";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { closeHint, hint } from "../lib/hint";
import { firstWeekday } from "../lib/locale";
import { isTyping } from "../lib/overlay";
import { fromLocal, toDay, toLocal, useNow } from "../lib/time";
import { useWidth } from "../lib/use-width";
import { useWords, withNode } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { LiveValue } from "../live-value/live-value";
import { Popover, PopoverContent } from "../popover/popover";
import { type Clock, useClock } from "../schedule/clock";
import { justDragged, trackDrag } from "../schedule/drag";
import { eventColors } from "../schedule/event-colors";
import type { Saving } from "../schedule/items";
import { eachDay } from "../schedule/items";
import type { MoveFailure } from "../schedule/pending";
import { PlaceProblem } from "../schedule/problem";
import { addDays, weekStart } from "../schedule/time-scale";
import { ScheduleToolbar } from "../schedule/toolbar";
import { scheduleWords } from "../schedule/words";
import { Select } from "../select/select";
import { TimeInput } from "../time-input/time-input";
import {
  type PlannedShift,
  type ShiftLeave,
  type ShiftPattern,
  type ShiftPerson,
  shiftHours,
  shiftProblems,
} from "./shifts";
import { shiftScheduleWords } from "./words";

const OPEN = "";

export interface ShiftScheduleProps {
  /** Names the schedule, in Title Case: "Ward Schedule". */
  label: string;
  /** Everybody on the schedule, in the order of the rows. */
  people: readonly ShiftPerson[];
  /** Every shift, also of other weeks, so rest and Copy Last Week can be worked out. */
  shifts: readonly PlannedShift[];
  /** The shifts people choose from: Early, Late, Night. */
  patterns: readonly ShiftPattern[];
  /** Who is away when. Nobody is planned on their leave. */
  leave?: readonly ShiftLeave[];
  /** A day in the week that is shown. */
  date?: string;
  defaultDate?: string;
  onDateChange?: (day: string) => void;
  /** 0 is Sunday, 1 is Monday. @default the FormatProvider's, else the region's */
  weekStartsOn?: 0 | 1 | 6;
  /**
   * Saves the schedule, with every shift in it. When the promise fails, it goes back to how it was
   * and the reason is shown. Leave it out for a schedule people only read.
   */
  onChange?: (shifts: PlannedShift[]) => Saving;
  /** How many people a day needs. Shown under the days as "2 short" or "Covered". */
  needs?: (day: string) => number;
  /** Hours between two shifts. @default 11 */
  minRest?: number;
  timeZone?: string;
  /** What a person is called here. @default "Employee" */
  personLabel?: string;
  toolbar?: ReactNode;
  className?: string;
}

interface Held {
  shift: PlannedShift;
  person: string;
  day: string;
  keys?: boolean;
}

const cellId = (person: string, day: string) => `${person}|${day}`;
let made = 0;
const newId = () => {
  made += 1;
  return `shift-${Date.now().toString(36)}-${made}`;
};

/**
 * Who works when, one week at a time. Pick a shift like a brush and paint it across the days,
 * drag it to someone else, or copy last week. Hours are held against the contract, and leave,
 * short nights and double shifts are told in words, on the shift itself.
 */
export function ShiftSchedule({
  label,
  people,
  shifts: given,
  patterns,
  leave = [],
  date: givenDate,
  defaultDate,
  onDateChange,
  weekStartsOn: starts,
  onChange,
  needs,
  minRest = 11,
  timeZone,
  personLabel: givenPerson,
  toolbar,
  className,
}: ShiftScheduleProps): ReactElement {
  const words = useWords("shiftSchedule", shiftScheduleWords);
  const shared = useWords("schedule", scheduleWords);
  const room = useWords("capacityRow", capacityRowWords);
  const personLabel = givenPerson ?? words.person;
  const clock = useClock(timeZone);
  const weekStartsOn = starts ?? firstWeekday(clock.locale);
  const zone = clock.timeZone;
  const today = toDay(useNow(), zone);
  const [frame, width] = useWidth<HTMLElement>();
  const phone = width > 0 && width < 720;
  const [innerDate, setInnerDate] = useState(defaultDate ?? today);
  const date = givenDate ?? innerDate;
  const first = weekStart(date, weekStartsOn);
  const days = eachDay(first, addDays(first, 6));
  const [oneDay, setOneDay] = useState(date);
  const shownDay = days.includes(oneDay) ? oneDay : first;
  const [trial, setTrial] = useState<PlannedShift[] | null>(null);
  const saves = useRef(0);
  const [failure, setFailure] = useState<MoveFailure | null>(null);
  const shifts = trial ?? given;
  const [brush, setBrush] = useState<string | null>(null);
  const [held, setHeld] = useState<Held | null>(null);
  const hold = useRef<Held | null>(null);
  const [open, setOpen] = useState<{ person: string; day: string; shift: string | null } | null>(
    null,
  );
  const [active, setActive] = useState<string | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const helpId = useId();
  const can = Boolean(onChange);
  const rows = [...people.map((each) => each.id), OPEN];
  const nameOf = (id: string) => people.find((each) => each.id === id)?.name ?? words.openShifts;
  const patternOf = (id?: string) => patterns.find((each) => each.id === id);
  const titleOf = (shift: PlannedShift) => patternOf(shift.pattern)?.name ?? words.shift;
  const inCell = (person: string, day: string) =>
    shifts
      .filter((shift) => (shift.person ?? OPEN) === person && shift.day === day)
      .sort((a, b) => a.from.localeCompare(b.from));
  const awayOn = (person: string, day: string) =>
    leave.find((each) => each.person === person && each.from <= day && each.to >= day);
  const problemsOf = (shift: PlannedShift) =>
    shiftProblems(shift, shifts, leave, { minRest, timeZone: zone }, words);

  useEffect(() => {
    if (!brush) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" && !isTyping(event)) setBrush(null);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [brush]);

  const save = (next: PlannedShift[], title: string) => {
    setFailure(null);
    const saving = onChange?.(next);
    if (!saving) return;
    saves.current += 1;
    setTrial(next);
    const done = () => {
      saves.current -= 1;
      if (saves.current === 0) setTrial(null);
    };
    saving.then(done, (error) => {
      done();
      const reason = error instanceof Error && error.message ? error.message : shared.notSaved;
      setFailure({ title, words: reason });
      announce(`${shared.isBack(title)}. ${reason}`, "assertive");
    });
  };
  const add = (person: string, day: string, pattern: ShiftPattern) => {
    const shift: PlannedShift = {
      id: newId(),
      person: person || null,
      day,
      from: pattern.from,
      to: pattern.to,
      pattern: pattern.id,
    };
    save([...shifts, shift], pattern.name);
    announce(
      [
        words.added(pattern.name, nameOf(person), clock.longDay(day)),
        ...problemsOf(shift).map((each) => `${each}.`),
      ].join(" "),
    );
  };
  const change = (shift: PlannedShift, to: Partial<PlannedShift>) =>
    save(
      shifts.map((each) => (each.id === shift.id ? { ...each, ...to } : each)),
      titleOf(shift),
    );
  const remove = (shift: PlannedShift) => {
    save(
      shifts.filter((each) => each.id !== shift.id),
      titleOf(shift),
    );
    announce(words.removed(titleOf(shift)));
  };
  /** One press with the brush: puts the shift there, or takes the same one away. */
  const paint = (person: string, day: string) => {
    const here = inCell(person, day);
    if (brush === "clear") {
      if (here.length > 0)
        save(
          shifts.filter((each) => !here.includes(each)),
          words.theDay,
        );
      return;
    }
    const pattern = patternOf(brush ?? undefined);
    if (!pattern) return;
    const same = here.find((each) => each.pattern === pattern.id);
    if (same && person !== OPEN) remove(same);
    else add(person, day, pattern);
  };
  const copyLastWeek = () => {
    let left = 0;
    const copies = shifts.flatMap((shift) => {
      const day = addDays(shift.day, 7);
      if (!days.includes(day) || shift.person === null) return [];
      if (awayOn(shift.person, day) || inCell(shift.person, day).length > 0) {
        left += 1;
        return [];
      }
      return [{ ...shift, id: newId(), day }];
    });
    save([...shifts, ...copies], words.lastWeek);
    announce(words.copied(copies.length, left));
  };
  const before = shifts.some((shift) => shift.person && days.includes(addDays(shift.day, 7)));

  const take = (next: Held | null) => {
    hold.current = next;
    setHeld(next);
  };
  const place = (spot: Held) => {
    if (spot.person === (spot.shift.person ?? OPEN) && spot.day === spot.shift.day) return;
    change(spot.shift, { person: spot.person || null, day: spot.day });
    announce(words.moved(titleOf(spot.shift), nameOf(spot.person), clock.longDay(spot.day)));
  };
  const drag = (event: PointerEvent<HTMLElement>, shift: PlannedShift) => {
    if (!can || brush) return;
    const el = event.currentTarget;
    const from = el.getBoundingClientRect();
    const grab = { x: event.clientX - from.left, y: event.clientY - from.top };
    let ghost: HTMLElement | undefined;
    trackDrag(event, {
      scrolls: () => [body.current, document.scrollingElement as HTMLElement],
      onStart: () => {
        closeHint();
        setOpen(null);
        ghost = el.cloneNode(true) as HTMLElement;
        ghost.setAttribute("aria-hidden", "true");
        ghost.setAttribute("inert", "");
        ghost.className = cn(
          el.className,
          "pointer-events-none fixed top-0 left-0 z-(--vera-z-tooltip) shadow-dragged",
        );
        ghost.style.width = `${from.width}px`;
        document.body.append(ghost);
      },
      onMove: (at) => {
        if (ghost) ghost.style.translate = `${at.x - grab.x}px ${at.y - grab.y}px`;
        const cell = [...(body.current?.querySelectorAll<HTMLElement>("[data-cell]") ?? [])].find(
          (each) => {
            const box = each.getBoundingClientRect();
            return at.x >= box.left && at.x < box.right && at.y >= box.top && at.y < box.bottom;
          },
        );
        if (!cell) return;
        const [person = "", day = ""] = (cell.dataset.cell ?? "").split("|");
        const now = hold.current;
        if (now?.person !== person || now.day !== day) take({ shift, person, day });
      },
      onEnd: (dropped) => {
        const spot = hold.current;
        ghost?.remove();
        take(null);
        if (dropped && spot) place(spot);
      },
    });
  };

  const focusCell = (person: string, day: string) => {
    setActive(cellId(person, day));
    requestAnimationFrame(() => {
      const cell = body.current?.querySelector<HTMLElement>(
        `[data-cell="${CSS.escape(cellId(person, day))}"]`,
      );
      const el = cell?.querySelector<HTMLElement>("button");
      el?.focus({ preventScroll: true });
      cell?.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
  };
  const press = (event: KeyboardEvent, person: string, day: string, shift?: PlannedShift) => {
    const { key } = event;
    const now = hold.current;
    const arrow = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[key];
    const upright = key === "ArrowUp" || key === "ArrowDown";
    const next = (at: { person: string; day: string }) => {
      if (!arrow) return at;
      return upright
        ? { ...at, person: rows[rows.indexOf(at.person) + arrow] ?? at.person }
        : { ...at, day: days[days.indexOf(at.day) + arrow] ?? at.day };
    };
    if (now?.keys) {
      if (key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        take(null);
        announce(shared.stays(titleOf(now.shift)), "assertive");
      } else if (key === " " || key === "Enter") {
        event.preventDefault();
        take(null);
        place(now);
        focusCell(now.person, now.day);
      } else if (arrow) {
        event.preventDefault();
        const spot = { ...now, ...next(now) };
        take(spot);
        announce(
          [
            nameOf(spot.person),
            clock.longDay(spot.day),
            ...problemsOf({ ...spot.shift, person: spot.person || null, day: spot.day }),
          ].join(". "),
          "assertive",
        );
      }
      return;
    }
    if (key === " " && shift && can && !brush) {
      event.preventDefault();
      closeHint();
      take({ shift, person, day, keys: true });
      announce(shared.pickedUpToMove, "assertive");
      return;
    }
    if ((key === "Delete" || key === "Backspace") && shift && can) {
      event.preventDefault();
      remove(shift);
      focusCell(person, day);
      return;
    }
    if (!arrow) return;
    event.preventDefault();
    const spot = next({ person, day });
    focusCell(spot.person, spot.day);
  };

  const heldWords = held
    ? problemsOf({ ...held.shift, person: held.person || null, day: held.day })
    : [];
  const stop = active ?? cellId(rows[0] ?? OPEN, days[0] ?? "");

  const cell = (person: string, day: string, wide?: boolean) => {
    const away = person ? awayOn(person, day) : undefined;
    const list = inCell(person, day);
    const id = cellId(person, day);
    const over = held?.person === person && held.day === day;
    const where = `${nameOf(person)}, ${clock.longDay(day)}`;
    const press1 = () => {
      if (justDragged()) return;
      if (brush) paint(person, day);
      else setOpen({ person, day, shift: null });
    };
    return (
      // biome-ignore lint/a11y/noStaticElementInteractions: only notes which button inside has focus
      <div
        data-cell={id}
        onFocus={() => setActive(id)}
        className={cn(
          "group/cell relative flex h-full min-h-12 gap-1 p-1 transition-colors duration-fast-02",
          wide ? "flex-row flex-wrap items-center" : "flex-col",
          over &&
            "bg-schedule-slot outline-1 -outline-offset-1 outline-schedule-slot-border outline-dashed",
          brush && can && "cursor-cell hover:bg-schedule-slot",
        )}
      >
        {away && (
          <span
            className="truncate rounded-event bg-schedule-closed px-1.5 py-1 type-label-01 text-schedule-text"
            {...hint(away.name, { whenCut: true })}
          >
            {away.name}
          </span>
        )}
        {list.map((shift, i) => {
          const problems = problemsOf(shift);
          const pattern = patternOf(shift.pattern);
          const night = shift.to <= shift.from;
          const gone = held?.shift.id === shift.id;
          const said = [
            titleOf(shift),
            night
              ? words.nextDay(clock.hours(shift.from, shift.to))
              : clock.hours(shift.from, shift.to),
            shift.note,
          ].filter(Boolean);
          return (
            <button
              key={shift.id}
              type="button"
              tabIndex={stop === id && i === 0 ? 0 : -1}
              aria-describedby={helpId}
              aria-haspopup={brush ? undefined : "dialog"}
              onPointerDown={(event) => drag(event, shift)}
              onKeyDown={(event) => press(event, person, day, shift)}
              onKeyUp={(event) => event.key === " " && !brush && event.preventDefault()}
              onBlur={() => hold.current?.keys && take(null)}
              onClick={() => {
                if (justDragged()) return;
                if (brush) paint(person, day);
                else setOpen({ person, day, shift: shift.id });
              }}
              className={cn(
                "relative flex min-w-0 touch-manipulation select-none items-start gap-1 rounded-event border px-1.5 py-1 text-start outline-none",
                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
                gone
                  ? "border-event-trace border-dashed bg-transparent text-transparent"
                  : cn(
                      eventColors[pattern?.color ?? "blue"].light,
                      "transition-shadow duration-fast-02 hover:shadow-raised",
                      person === OPEN && "border-dashed",
                      can && !brush ? "cursor-grab" : "cursor-[inherit]",
                      problems.length > 0 && "ring-1 ring-schedule-clash",
                    ),
              )}
              {...(gone ? {} : hint([...said, ...problems].join("\n")))}
            >
              <span className="sr-only">{[...said, where, ...problems].join(", ")}</span>
              {problems.length > 0 && !gone && (
                <Icon icon={Warning} size="sm" weight="fill" className="shrink-0" />
              )}
              <span aria-hidden className="min-w-0">
                <span className="flex items-center gap-1 type-label-01 font-medium">
                  <span className="truncate">{titleOf(shift)}</span>
                  {night && <Icon icon={Moon} size="xs" className="shrink-0" />}
                </span>
                <span className="block truncate type-label-01 tabular-nums">
                  {clock.hours(shift.from, shift.to)}
                </span>
              </span>
            </button>
          );
        })}
        {over && heldWords.length > 0 && (
          <PlaceProblem
            words={heldWords}
            className="absolute top-full left-0 z-20 mt-1 whitespace-nowrap shadow-overlay"
          />
        )}
        {can && (list.length === 0 || person === OPEN || wide) ? (
          <button
            type="button"
            tabIndex={stop === id && list.length === 0 ? 0 : -1}
            aria-label={words.addShiftTo(where, away?.name)}
            aria-haspopup={brush ? undefined : "dialog"}
            onClick={press1}
            onKeyDown={(event) => press(event, person, day)}
            className={cn(
              "flex min-h-6 cursor-[inherit] items-center justify-center rounded-event bg-transparent text-schedule-text opacity-0 outline-none",
              wide
                ? "w-8 opacity-100"
                : list.length > 0
                  ? "absolute end-1 top-1 size-6 bg-schedule-background"
                  : "flex-1",
              "group-hover/cell:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-focus pointer-coarse:opacity-60",
              !brush && "cursor-pointer hover:bg-schedule-background-hover",
            )}
          >
            <Icon icon={brush === "clear" ? Eraser : brush ? PaintBrush : Plus} size="sm" />
          </button>
        ) : (
          list.length === 0 &&
          !away && <span className="sr-only">{person ? words.off : words.noOpenShifts}</span>
        )}
      </div>
    );
  };

  const meter = (person: ShiftPerson) => {
    const used =
      Math.round(
        shifts
          .filter((shift) => shift.person === person.id && days.includes(shift.day))
          .reduce((sum, shift) => sum + shiftHours(shift, patterns, zone), 0) * 10,
      ) / 10;
    const contract = person.contract;
    const says =
      contract === undefined
        ? null
        : used === contract
          ? room.full
          : used > contract
            ? capacityWords({ used, capacity: contract }, words.hours, room)
            : words.hoursLeft(Math.round((contract - used) * 10) / 10);
    const most = Math.max(contract ?? 0, used, 1);
    return (
      <div className="min-w-0">
        <div className="truncate type-label-01 text-schedule-text tabular-nums">
          {withNode(
            (slot) =>
              contract === undefined ? words.hours(slot) : words.ofContract(slot, contract),
            <LiveValue value={used} />,
          )}
          {says && ", "}
          {says && (
            <span
              className={cn(
                contract !== undefined && used > contract && "font-medium text-capacity-over-text",
              )}
            >
              {says}
            </span>
          )}
        </div>
        {contract !== undefined && (
          <span
            aria-hidden
            className="relative mt-1 block h-1 overflow-hidden rounded-full bg-capacity-track"
          >
            <span
              className={cn(
                "absolute inset-0 origin-left transition-[scale] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
                used > contract ? "bg-capacity-over" : "bg-capacity-fill",
              )}
              style={{ scale: `${used / most} 1` }}
            />
            {used > contract && (
              <span
                className="absolute inset-0 origin-left bg-capacity-full transition-[scale] duration-moderate-01"
                style={{ scale: `${contract / most} 1` }}
              />
            )}
          </span>
        )}
      </div>
    );
  };
  const cover = (day: string) => {
    const need = needs?.(day) ?? 0;
    const has = new Set(
      shifts.filter((shift) => shift.day === day && shift.person).map((shift) => shift.person),
    ).size;
    const says =
      has < need ? words.short(need - has) : has > need ? words.extra(has - need) : words.covered;
    return (
      <span className="type-label-01 tabular-nums">
        <span className="text-schedule-text">{words.cover(has, need)}, </span>
        <span
          className={has < need ? "font-medium text-capacity-over-text" : "text-schedule-title"}
        >
          <LiveValue value={says} />
        </span>
      </span>
    );
  };
  const openShift = open?.shift ? shifts.find((each) => each.id === open.shift) : undefined;

  return (
    <section aria-label={label} ref={frame} className={cn("min-w-0", className)}>
      <ScheduleToolbar
        title={clock.range(first, addDays(first, 6))}
        step="week"
        onStep={(by) => {
          const to = addDays(date, by * 7);
          if (givenDate === undefined) setInnerDate(to);
          onDateChange?.(to);
        }}
        onToday={() => {
          if (givenDate === undefined) setInnerDate(today);
          setOneDay(today);
          onDateChange?.(today);
        }}
        atToday={days.includes(today)}
        clock={clock}
        zoneAt={Date.parse(`${first}T12:00:00Z`)}
      >
        {toolbar}
        {can && before && (
          <Button variant="secondary" startIcon={<Icon icon={Copy} />} onClick={copyLastWeek}>
            {words.copyLastWeek}
          </Button>
        )}
      </ScheduleToolbar>
      {can && (
        <div
          role="toolbar"
          aria-label={words.paintLabel}
          className="mb-3 flex flex-wrap items-center gap-1.5"
        >
          <span className="me-1 type-label-01 text-schedule-text">{words.paint}</span>
          {patterns.map((pattern) => (
            <button
              key={pattern.id}
              type="button"
              aria-pressed={brush === pattern.id}
              onClick={() => setBrush(brush === pattern.id ? null : pattern.id)}
              className={cn(
                "h-control-sm cursor-pointer rounded-event border px-2 type-label-01 outline-none transition-shadow duration-fast-02",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                eventColors[pattern.color ?? "blue"].light,
                brush === pattern.id && "ring-2 ring-event-ring",
              )}
            >
              <span className="font-medium">{pattern.name}</span>{" "}
              <span className="tabular-nums">{clock.hours(pattern.from, pattern.to)}</span>
            </button>
          ))}
          <Button
            size="sm"
            variant="ghost"
            aria-pressed={brush === "clear"}
            startIcon={<Icon icon={Eraser} />}
            onClick={() => setBrush(brush === "clear" ? null : "clear")}
          >
            {words.clear}
          </Button>
          {brush && (
            <span className="flex animate-enter items-center gap-2 type-helper-01 text-schedule-text reduced-motion:animate-none">
              {brush === "clear" ? words.pressToClear : words.pressToFill}
              <Button size="sm" variant="secondary" onClick={() => setBrush(null)}>
                {words.done}
              </Button>
            </span>
          )}
        </div>
      )}
      {failure && (
        <div className="mb-3 flex animate-enter items-center gap-2 reduced-motion:animate-none">
          <PlaceProblem words={[shared.isBack(failure.title), failure.words]} blocked />
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            aria-label={shared.dismiss}
            onClick={() => setFailure(null)}
            {...hint(shared.dismiss)}
          >
            <Icon icon={X} />
          </Button>
        </div>
      )}
      {width > 0 && phone ? (
        <div ref={body}>
          <fieldset
            aria-label={words.day}
            className="m-0 mb-3 grid min-w-0 grid-cols-7 gap-1 border-0 p-0"
          >
            {days.map((day) => (
              <button
                key={day}
                type="button"
                aria-pressed={day === shownDay}
                onClick={() => setOneDay(day)}
                className={cn(
                  "flex h-12 cursor-pointer flex-col items-center justify-center rounded-event border type-label-01 tabular-nums outline-none focus-visible:outline-2 focus-visible:outline-focus",
                  day === shownDay
                    ? "border-schedule-today bg-schedule-today text-schedule-today-text"
                    : "border-schedule-border bg-schedule-background text-schedule-text",
                )}
              >
                {clock.weekday(day)} <span className="font-semibold">{Number(day.slice(8))}</span>
                <span className="sr-only"> {clock.shortMonth(day)}</span>
              </button>
            ))}
          </fieldset>
          {needs && <p className="m-0 mb-2">{cover(shownDay)}</p>}
          <ul className="m-0 list-none divide-y divide-schedule-line rounded-schedule border border-schedule-border bg-schedule-background p-0">
            {rows.map((id) => {
              const person = people.find((each) => each.id === id);
              return (
                <li key={id || "open"} className="px-2 py-2">
                  <div className="px-1 type-body-compact-01 font-medium text-schedule-title">
                    {nameOf(id)}
                  </div>
                  {person && <div className="max-w-48 px-1">{meter(person)}</div>}
                  {cell(id, shownDay, true)}
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        width > 0 && (
          <div
            ref={body}
            className="relative isolate overflow-x-auto rounded-schedule border border-schedule-border bg-schedule-background"
          >
            <table className="h-px w-full min-w-[60rem] table-fixed border-separate border-spacing-0">
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="sticky left-0 z-10 w-52 border-schedule-line-strong border-e border-b bg-schedule-background px-3 py-2 text-start type-label-01 font-medium text-schedule-text"
                  >
                    {personLabel}
                  </th>
                  {days.map((day) => (
                    <th
                      key={day}
                      scope="col"
                      className="border-schedule-line border-schedule-line-strong border-b border-s px-2 py-2 text-start align-bottom type-label-01 font-normal first-of-type:border-s-0"
                    >
                      <span
                        className={cn(
                          "block",
                          day === today
                            ? "font-semibold text-schedule-title"
                            : "font-medium text-schedule-text",
                        )}
                      >
                        {clock.weekday(day)}{" "}
                        <span
                          className={cn(
                            day === today &&
                              "rounded-full bg-schedule-today px-1.5 leading-5 text-schedule-today-text",
                          )}
                        >
                          {Number(day.slice(8))}
                        </span>
                      </span>
                      {needs && <span className="mt-0.5 block">{cover(day)}</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((id, row) => {
                  const person = people.find((each) => each.id === id);
                  const line = row < rows.length - 1 && "border-b";
                  return (
                    <tr key={id || "open"} className={cn(!person && "bg-schedule-group")}>
                      <th
                        scope="row"
                        className={cn(
                          "sticky left-0 z-10 h-full border-schedule-line border-e border-e-schedule-line-strong px-3 py-2 text-start font-normal",
                          person ? "bg-schedule-background" : "bg-schedule-group",
                          line,
                        )}
                      >
                        <div className="flex items-center gap-2">
                          {person ? (
                            <Avatar name={person.name} image={person.image} size="md" decorative />
                          ) : (
                            <Icon icon={UserCirclePlus} className="text-schedule-text" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div
                              className="truncate type-body-compact-01 font-medium text-schedule-title"
                              {...hint(nameOf(id), { whenCut: true })}
                            >
                              {nameOf(id)}
                            </div>
                            {person ? (
                              meter(person)
                            ) : (
                              <div className="type-label-01 text-schedule-text">
                                {words.toFill(
                                  shifts.filter((each) => !each.person && days.includes(each.day))
                                    .length,
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </th>
                      {days.map((day) => (
                        <td
                          key={day}
                          className={cn(
                            "h-full border-schedule-line border-s p-0 align-top first-of-type:border-s-0",
                            line,
                          )}
                        >
                          {cell(id, day)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      )}
      <p id={helpId} hidden>
        {can ? words.help : ""}
      </p>
      <Popover open={open !== null} onOpenChange={(next) => !next && setOpen(null)}>
        {open && (
          <PopoverContent
            title={openShift ? titleOf(openShift) : words.addShift}
            description={`${nameOf(open.person)}, ${clock.longDay(open.day)}`}
            align="start"
            width="sm"
            anchor={() =>
              body.current?.querySelector<HTMLElement>(
                `[data-cell="${CSS.escape(cellId(open.person, open.day))}"]`,
              ) ?? null
            }
            finalFocus={() =>
              body.current?.querySelector<HTMLElement>(
                `[data-cell="${CSS.escape(cellId(open.person, open.day))}"] button`,
              ) ?? true
            }
          >
            {openShift ? (
              <ShiftDetails
                shift={openShift}
                people={people}
                personLabel={personLabel}
                problemsOf={problemsOf}
                can={can}
                clock={clock}
                onSave={(to) => {
                  setOpen(null);
                  change(openShift, to);
                }}
                onRemove={() => {
                  setOpen(null);
                  remove(openShift);
                }}
              />
            ) : (
              <div className="flex flex-col gap-1.5">
                {patterns.map((pattern) => (
                  <button
                    key={pattern.id}
                    type="button"
                    onClick={() => {
                      setOpen(null);
                      add(open.person, open.day, pattern);
                    }}
                    className={cn(
                      "flex cursor-pointer items-baseline justify-between gap-2 rounded-event border px-2 py-1.5 text-start type-body-compact-01 outline-none",
                      "transition-shadow duration-fast-02 hover:shadow-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
                      eventColors[pattern.color ?? "blue"].light,
                    )}
                  >
                    <span className="font-medium">{pattern.name}</span>
                    <span className="type-label-01 tabular-nums">
                      {clock.hours(pattern.from, pattern.to)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </PopoverContent>
        )}
      </Popover>
    </section>
  );
}

function ShiftDetails({
  shift,
  people,
  personLabel,
  problemsOf,
  can,
  clock,
  onSave,
  onRemove,
}: {
  shift: PlannedShift;
  people: readonly ShiftPerson[];
  personLabel: string;
  problemsOf: (shift: PlannedShift) => readonly string[];
  can: boolean;
  clock: Clock;
  onSave: (to: Partial<PlannedShift>) => void;
  onRemove: () => void;
}): ReactElement {
  const words = useWords("shiftSchedule", shiftScheduleWords);
  const [draft, setDraft] = useState({
    day: shift.day,
    from: shift.from,
    to: shift.to,
    person: shift.person,
  });
  // What would be wrong shows while people choose, as it does while they drag.
  const problems = problemsOf({ ...shift, ...draft });
  if (!can)
    return (
      <div className="flex flex-col gap-1.5 tabular-nums">
        {clock.hours(shift.from, shift.to)}
        {shift.note && <span>{shift.note}</span>}
        {problems.length > 0 && <PlaceProblem words={problems} className="self-start" />}
      </div>
    );
  return (
    <div className="flex flex-col gap-3">
      {problems.length > 0 && <PlaceProblem words={problems} className="self-start" />}
      {shift.note && <span>{shift.note}</span>}
      <Select
        aria-label={personLabel}
        value={draft.person ?? "open"}
        onValueChange={(id) =>
          setDraft({ ...draft, person: id === "open" ? null : (id as string) })
        }
        items={[
          { value: "open", label: words.nobody },
          ...people.map((each) => ({ value: each.id, label: each.name })),
        ]}
      />
      <DatePicker
        aria-label={words.day}
        value={toLocal(draft.day)}
        onValueChange={(day) => day && setDraft({ ...draft, day: fromLocal(day) })}
      />
      <div className="flex flex-wrap items-center gap-1.5">
        <TimeInput
          aria-label={words.starts}
          value={draft.from}
          hourCycle={clock.hourCycle}
          onValueChange={(from) => from && setDraft({ ...draft, from })}
        />
        {words.to}
        <TimeInput
          aria-label={words.ends}
          value={draft.to}
          hourCycle={clock.hourCycle}
          onValueChange={(to) => to && setDraft({ ...draft, to })}
        />
      </div>
      <div className="flex justify-between gap-2">
        <Button
          variant="danger-quiet"
          size="sm"
          startIcon={<Icon icon={Trash} />}
          onClick={onRemove}
        >
          {words.remove}
        </Button>
        <Button
          size="sm"
          disabled={
            draft.day === shift.day &&
            draft.from === shift.from &&
            draft.to === shift.to &&
            draft.person === shift.person
          }
          onClick={() => onSave(draft)}
        >
          {words.save}
        </Button>
      </div>
    </div>
  );
}
