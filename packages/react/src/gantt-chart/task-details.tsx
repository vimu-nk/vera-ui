import { type FormEvent, type ReactElement, type ReactNode, useState } from "react";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { DatePicker } from "../date-picker/date-picker";
import { daysBetween, fromLocal, toLocal } from "../lib/time";
import { useWords } from "../lib/use-words";
import { Popover, PopoverContent } from "../popover/popover";
import { ProgressBar } from "../progress-bar/progress-bar";
import type { Clock } from "../schedule/clock";
import { PlaceProblem } from "../schedule/problem";
import { addDays } from "../schedule/time-scale";
import { scheduleWords } from "../schedule/words";
import {
  countWorkdays,
  type Days,
  type DaysOff,
  type GanttTask,
  type Plan,
  type PlanRow,
} from "./plan";
import { ganttChartWords } from "./words";

/** What a move would do, told before it happens. */
export interface MoveVerdict {
  words: readonly string[];
  blocked: boolean;
  /** Good to know, nothing is wrong: "2 others move along". */
  also: readonly string[];
}

interface TaskDetailsProps<Task extends GanttTask> {
  row: PlanRow<Task> | null;
  plan: Plan<Task>;
  off: DaysOff;
  clock: Clock;
  anchor: () => HTMLElement | null;
  onClose: () => void;
  judge: (row: PlanRow<Task>, to: Days) => MoveVerdict;
  onMove?: (row: PlanRow<Task>, to: Days) => void;
  children?: ReactNode;
}

/** Opens beside a task: when it is, what it waits for, and the way to move it without dragging. */
export function TaskDetails<Task extends GanttTask>({
  row,
  onClose,
  ...rest
}: TaskDetailsProps<Task>): ReactElement {
  // Keeps the words while it closes.
  const [last, setLast] = useState(row);
  if (row && row !== last) setLast(row);
  return (
    <Popover open={row !== null} onOpenChange={(open) => !open && onClose()}>
      {last && <Details key={last.task.id} row={last} onClose={onClose} {...rest} />}
    </Popover>
  );
}

function Details<Task extends GanttTask>({
  row,
  plan,
  off,
  clock,
  anchor,
  onClose,
  judge,
  onMove,
  children,
}: Omit<TaskDetailsProps<Task>, "row"> & { row: PlanRow<Task> }): ReactElement {
  const words = useWords("ganttChart", ganttChartWords);
  const shared = useWords("schedule", scheduleWords);
  const [moving, setMoving] = useState(false);
  const { task, start, end, leaves, spare, early } = row;
  const phase = leaves.length > 0;
  const late = task.planned ? daysBetween(task.planned.end, end) : 0;
  const waits = plan.links.filter((link) => link.to === task.id);
  const holds = plan.links.filter((link) => link.from === task.id);
  const titleOf = (id: string) => plan.row.get(id)?.task.title;
  return (
    <PopoverContent
      anchor={anchor}
      side="bottom"
      align="start"
      width={moving ? "auto" : "md"}
      title={moving ? shared.moveNamed(task.title) : task.title}
      finalFocus={() => anchor() ?? true}
      footer={
        onMove && !task.locked && !moving ? (
          <Button variant="secondary" size="sm" onClick={() => setMoving(true)}>
            {shared.moveTo}
          </Button>
        ) : undefined
      }
    >
      {moving && onMove ? (
        <MoveForm
          row={row}
          off={off}
          judge={(to) => judge(row, to)}
          onCancel={() => setMoving(false)}
          onSubmit={(to) => {
            onClose();
            onMove(row, to);
          }}
        />
      ) : (
        <div className="flex flex-col gap-2 type-body-compact-01 text-popover-text">
          <span className="tabular-nums">
            {start === end
              ? clock.longDay(start)
              : clock.words.to(clock.longDay(start), clock.longDay(end))}
            {!task.milestone && ` (${words.work(countWorkdays(start, end, off))})`}
          </span>
          {!task.milestone && <ProgressBar value={row.progress} label={words.done} size="sm" />}
          {task.owner && (
            <span className="flex items-center gap-2">
              <Avatar name={task.owner.name} image={task.owner.image} size="xs" decorative />
              {task.owner.name}
            </span>
          )}
          {late !== 0 && task.planned && (
            <span>
              {(late > 0 ? words.endsLater : words.endsEarlier)(
                Math.abs(late),
                clock.shortDay(task.planned.end),
              )}
            </span>
          )}
          {waits.length > 0 && (
            <span>{words.waitsFor(waits.map((link) => titleOf(link.from)).join(", "))}</span>
          )}
          {holds.length > 0 && (
            <span>{words.finishBefore(holds.map((link) => titleOf(link.to)).join(", "))}</span>
          )}
          {!phase && row.progress < 100 && (
            <span>{spare === 0 ? words.decidesEnd : words.canSlip(spare)}</span>
          )}
          {task.locked && <span>{shared.isLocked}</span>}
          {early.length > 0 && (
            <PlaceProblem
              words={[words.startsBefore(early.map((each) => each.title))]}
              className="self-start"
            />
          )}
          {task.note && <span>{task.note}</span>}
          {children}
        </div>
      )}
    </PopoverContent>
  );
}

function MoveForm<Task extends GanttTask>({
  row,
  off,
  judge,
  onSubmit,
  onCancel,
}: {
  row: PlanRow<Task>;
  off: DaysOff;
  judge: (to: Days) => MoveVerdict;
  onSubmit: (to: Days) => void;
  onCancel: () => void;
}): ReactElement {
  const words = useWords("ganttChart", ganttChartWords);
  const shared = useWords("schedule", scheduleWords);
  const [draft, setDraft] = useState<Days>({ start: row.start, end: row.end });
  const point = row.task.milestone;
  // A phase moves as a whole, so its end follows from its tasks.
  const whole = row.leaves.length > 0;
  const verdict = judge(draft);
  const wrong = draft.end < draft.start;
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        if (!wrong && !verdict.blocked) onSubmit(draft);
      }}
    >
      <div className="flex flex-col gap-1.5">
        <span className="type-label-01 text-field-label">{point ? shared.day : shared.starts}</span>
        <DatePicker
          aria-label={point ? shared.day : shared.starts}
          value={toLocal(draft.start)}
          disabledDays={off.length ? { dayOfWeek: [...off] } : undefined}
          onValueChange={(date) => {
            if (!date) return;
            const start = fromLocal(date);
            // The end follows the start, so the length stays the same until people change it.
            setDraft({
              start,
              end: point ? start : addDays(draft.end, daysBetween(draft.start, start)),
            });
          }}
        />
      </div>
      {!point && !whole && (
        <div className="flex flex-col gap-1.5">
          <span className="type-label-01 text-field-label">{shared.ends}</span>
          <DatePicker
            aria-label={shared.ends}
            value={toLocal(draft.end)}
            min={toLocal(draft.start)}
            disabledDays={off.length ? { dayOfWeek: [...off] } : undefined}
            onValueChange={(date) => date && setDraft({ ...draft, end: fromLocal(date) })}
          />
          <span className="type-helper-01 text-field-description">
            {wrong ? shared.endBeforeStart : words.work(countWorkdays(draft.start, draft.end, off))}
          </span>
        </div>
      )}
      <div role="status" className="flex max-w-72 flex-col items-start gap-2 empty:hidden">
        {!wrong && verdict.words.length > 0 && (
          <PlaceProblem words={verdict.words} blocked={verdict.blocked} />
        )}
        {!wrong && verdict.also.length > 0 && <PlaceProblem words={verdict.also} quiet />}
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {shared.cancel}
        </Button>
        <Button type="submit" disabled={wrong || verdict.blocked}>
          {shared.move}
          <span className="sr-only"> {row.task.title}</span>
        </Button>
      </div>
    </form>
  );
}
