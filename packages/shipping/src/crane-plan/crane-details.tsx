import { Button, Field, Popover, PopoverContent, Select } from "@vera-ui/react";
import {
  type Clock,
  MINUTE,
  PlaceProblem,
  readDate,
  scheduleWords,
  useWords,
} from "@vera-ui/react/kit";
import { type FormEvent, type ReactElement, type ReactNode, useState } from "react";
import { Moment } from "../berth-plan/berth-details";
import type { Spot, SpotVerdict } from "../lib/hand";
import { cranePlanWords, quayPlanWords, shippingWords } from "../words";
import { type CraneJob, type PlannedCrane, spotOfJob, twoDigits } from "./cranes";

interface CraneDetailsProps {
  job: CraneJob | null;
  anchor: () => HTMLElement | null;
  onClose: () => void;
  clock: Clock;
  cranes: readonly PlannedCrane[];
  bays: readonly number[];
  problems: readonly string[];
  judge: (job: CraneJob, spot: Spot) => SpotVerdict;
  /** Leave it out when the job cannot be moved. */
  onMove?: (job: CraneJob, spot: Spot) => void;
  children?: ReactNode;
}

/** Opens beside a job: what it is, and the way to give it another crane, bay or time. */
export function CraneDetails({ job, onClose, ...rest }: CraneDetailsProps): ReactElement {
  // Keeps the words while it closes.
  const [last, setLast] = useState(job);
  if (job && job !== last) setLast(job);
  return (
    <Popover open={job !== null} onOpenChange={(open) => !open && onClose()}>
      {last && <Details key={last.id} job={last} onClose={onClose} {...rest} />}
    </Popover>
  );
}

function Details({
  job,
  anchor,
  onClose,
  clock,
  cranes,
  bays,
  problems,
  judge,
  onMove,
  children,
}: CraneDetailsProps & { job: CraneJob }): ReactElement {
  const words = useWords("cranePlan", cranePlanWords);
  const common = useWords("shipping", shippingWords);
  const plans = useWords("quayPlans", quayPlanWords);
  const schedule = useWords("schedule", scheduleWords);
  const [moving, setMoving] = useState(false);
  const spot = spotOfJob(job, bays);
  const name = cranes.find((each) => each.id === job.crane)?.name ?? job.crane;
  const title = `${name}, ${common.bay(twoDigits(job.bay))}`;
  const late = job.planned
    ? Math.round((spot.from - readDate(job.planned.start).getTime()) / MINUTE)
    : 0;
  const facts = [
    job.work,
    `${clock.when(job)} (${clock.length((spot.to - spot.from) / MINUTE)})`,
    job.moves !== undefined &&
      (job.done
        ? words.movesDone(String(job.done), String(job.moves))
        : plans.moves(job.moves, String(job.moves))),
    late !== 0 && (late > 0 ? plans.later : plans.earlier)(clock.length(Math.abs(late))),
    job.locked && schedule.isLocked,
  ].filter(Boolean) as string[];
  return (
    <PopoverContent
      anchor={anchor}
      side="bottom"
      align="start"
      width={moving ? "auto" : "sm"}
      title={moving ? schedule.moveNamed(title) : title}
      finalFocus={() => anchor() ?? true}
      footer={
        onMove && !moving ? (
          <Button variant="secondary" size="sm" onClick={() => setMoving(true)}>
            {schedule.moveTo}
          </Button>
        ) : undefined
      }
    >
      {moving && onMove ? (
        <MoveForm
          job={job}
          cranes={cranes}
          bays={bays}
          clock={clock}
          judge={judge}
          onCancel={() => setMoving(false)}
          onSubmit={(next, to) => {
            onClose();
            onMove(next, to);
          }}
        />
      ) : (
        <div className="flex flex-col gap-1.5 type-body-compact-01 text-popover-text tabular-nums">
          {facts.map((each) => (
            <span key={each}>{each}</span>
          ))}
          {problems.map((each) => (
            <PlaceProblem key={each} words={[each]} className="self-start" />
          ))}
          {children}
        </div>
      )}
    </PopoverContent>
  );
}

function MoveForm({
  job,
  cranes,
  bays,
  clock,
  judge,
  onCancel,
  onSubmit,
}: {
  job: CraneJob;
  cranes: readonly PlannedCrane[];
  bays: readonly number[];
  clock: Clock;
  judge: (job: CraneJob, spot: Spot) => SpotVerdict;
  onCancel: () => void;
  onSubmit: (job: CraneJob, spot: Spot) => void;
}): ReactElement {
  const words = useWords("cranePlan", cranePlanWords);
  const schedule = useWords("schedule", scheduleWords);
  const [crane, setCrane] = useState(job.crane);
  const [spot, setSpot] = useState(() => spotOfJob(job, bays));
  const here = job.state === "actual";
  const wanted = { ...job, crane };
  const verdict =
    spot.to < spot.from + MINUTE
      ? { words: [words.endBeforeStart], blocked: true }
      : judge(wanted, spot);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        if (!verdict.blocked) onSubmit(wanted, spot);
      }}
    >
      {!here && (
        <div className="flex gap-3">
          <Field label={words.crane} className="flex-1">
            <Select
              value={crane}
              onValueChange={(id) => setCrane(id as string)}
              items={cranes.map((each) => ({ value: each.id, label: each.name }))}
            />
          </Field>
          <Field label={words.bay} className="flex-1">
            <Select
              value={String(spot.row)}
              onValueChange={(row) => setSpot({ ...spot, row: Number(row) })}
              items={bays.map((bay, i) => ({ value: String(i), label: twoDigits(bay) }))}
            />
          </Field>
        </div>
      )}
      {!here && (
        <Moment
          label={schedule.starts}
          at={spot.from}
          clock={clock}
          onChange={(from) => setSpot({ ...spot, from, to: from + (spot.to - spot.from) })}
        />
      )}
      <Moment
        label={schedule.ends}
        at={spot.to}
        clock={clock}
        onChange={(to) => setSpot({ ...spot, to })}
      />
      <div role="status" className="flex flex-col items-start gap-1 empty:hidden">
        {verdict.words.map((each) => (
          <PlaceProblem key={each} words={[each]} blocked={verdict.blocked} />
        ))}
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {schedule.cancel}
        </Button>
        <Button type="submit" disabled={verdict.blocked}>
          {schedule.move}
        </Button>
      </div>
    </form>
  );
}
