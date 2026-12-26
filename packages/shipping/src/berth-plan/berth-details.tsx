import {
  Button,
  DateTimePicker,
  Field,
  NumberInput,
  Popover,
  PopoverContent,
  Select,
} from "@vera-ui/react";
import {
  type Clock,
  MINUTE,
  PlaceProblem,
  readDate,
  scheduleWords,
  useWords,
} from "@vera-ui/react/kit";
import { type FormEvent, type ReactElement, type ReactNode, useState } from "react";
import type { Spot, SpotVerdict } from "../lib/hand";
import { berthPlanWords, quayPlanWords, shippingWords } from "../words";
import { type BerthVessel, berthOf, type Quay, spotOf } from "./berths";

interface BerthDetailsProps {
  vessel: BerthVessel | null;
  anchor: () => HTMLElement | null;
  onClose: () => void;
  clock: Clock;
  quay: Quay;
  problems: readonly string[];
  judge: (vessel: BerthVessel, spot: Spot) => SpotVerdict;
  /** Leave it out when vessels cannot be moved. */
  onMove?: (vessel: BerthVessel, spot: Spot) => void;
  children?: ReactNode;
}

/** Opens beside a vessel: what is known about her, and the way to move her without dragging. */
export function BerthDetails({ vessel, onClose, ...rest }: BerthDetailsProps): ReactElement {
  // Keeps the words while it closes.
  const [last, setLast] = useState(vessel);
  if (vessel && vessel !== last) setLast(vessel);
  return (
    <Popover open={vessel !== null} onOpenChange={(open) => !open && onClose()}>
      {last && <Details key={last.id} vessel={last} onClose={onClose} {...rest} />}
    </Popover>
  );
}

/** "Berth 2, 340 m to 539 m" */
export function writePlace(
  quay: Quay,
  position: number,
  length: number,
  words: typeof berthPlanWords,
): string {
  const berth = berthOf(quay, position, length);
  const meters = words.meters(String(Math.round(position)), String(Math.round(position + length)));
  return berth ? words.atBerth(berth.name, meters) : meters;
}

function Details({
  vessel,
  anchor,
  onClose,
  clock,
  quay,
  problems,
  judge,
  onMove,
  children,
}: BerthDetailsProps & { vessel: BerthVessel }): ReactElement {
  const words = useWords("berthPlan", berthPlanWords);
  const common = useWords("shipping", shippingWords);
  const plans = useWords("quayPlans", quayPlanWords);
  const schedule = useWords("schedule", scheduleWords);
  const [moving, setMoving] = useState(false);
  const spot = spotOf(vessel);
  const late = vessel.planned
    ? Math.round((spot.from - readDate(vessel.planned.start).getTime()) / MINUTE)
    : 0;
  const facts = [
    [vessel.voyage && common.voyage(vessel.voyage), vessel.service].filter(Boolean).join(", "),
    `${clock.when(vessel)} (${clock.length((spot.to - spot.from) / MINUTE)})`,
    vessel.position !== undefined && writePlace(quay, vessel.position, vessel.length, words),
    words.size(
      vessel.length,
      vessel.draft,
      vessel.draftOut === vessel.draft ? undefined : vessel.draftOut,
    ),
    vessel.side === "starboard" ? words.starboardSide : words.portSide,
    [
      vessel.cranes && plans.cranes(vessel.cranes),
      vessel.moves && plans.moves(vessel.moves, vessel.moves.toLocaleString(clock.locale)),
    ]
      .filter(Boolean)
      .join(", "),
    late !== 0 && (late > 0 ? plans.later : plans.earlier)(clock.length(Math.abs(late))),
    vessel.locked && words.isLocked,
  ].filter(Boolean) as string[];
  return (
    <PopoverContent
      anchor={anchor}
      side="bottom"
      align="start"
      width={moving ? "auto" : "md"}
      title={moving ? schedule.moveNamed(vessel.name) : vessel.name}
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
          vessel={vessel}
          quay={quay}
          clock={clock}
          judge={judge}
          onCancel={() => setMoving(false)}
          onSubmit={(next) => {
            onClose();
            onMove(vessel, next);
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

/** Berth, meters and times in a small form, with what is wrong with them while people choose. */
function MoveForm({
  vessel,
  quay,
  clock,
  judge,
  onCancel,
  onSubmit,
}: {
  vessel: BerthVessel;
  quay: Quay;
  clock: Clock;
  judge: (vessel: BerthVessel, spot: Spot) => SpotVerdict;
  onCancel: () => void;
  onSubmit: (spot: Spot) => void;
}): ReactElement {
  const words = useWords("berthPlan", berthPlanWords);
  const schedule = useWords("schedule", scheduleWords);
  const common = useWords("shipping", shippingWords);
  const [spot, setSpot] = useState(() => spotOf(vessel));
  const here = vessel.state === "actual";
  const right = spot.to < spot.from + MINUTE;
  const verdict = right ? { words: [words.leavesTooEarly], blocked: true } : judge(vessel, spot);
  const most = Math.max(0, quay.length - vessel.length);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        if (!verdict.blocked) onSubmit(spot);
      }}
    >
      {!here && (
        <div className="flex gap-3">
          <Field label={words.berth} className="flex-1">
            <Select
              value={berthOf(quay, spot.row, vessel.length)?.id ?? null}
              onValueChange={(id) => {
                const berth = quay.berths.find((each) => each.id === id);
                if (berth) setSpot({ ...spot, row: Math.min(most, berth.from) });
              }}
              items={quay.berths.map((each) => ({ value: each.id, label: each.name }))}
            />
          </Field>
          <Field label={words.startsAt} className="w-32">
            <NumberInput
              value={Math.round(spot.row)}
              min={0}
              max={most}
              step={5}
              onValueChange={(row) => row !== null && setSpot({ ...spot, row })}
            />
          </Field>
        </div>
      )}
      {!here && (
        <Moment
          label={words.comesAlongside}
          at={spot.from}
          clock={clock}
          onChange={(from) => setSpot({ ...spot, from, to: from + (spot.to - spot.from) })}
        />
      )}
      <Moment
        label={common.leaves}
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
          <span aria-hidden>{schedule.move}</span>
          <span className="sr-only">{schedule.moveNamed(vessel.name)}</span>
        </Button>
      </div>
    </form>
  );
}

/** A date and a time under one name. */
export function Moment({
  label,
  at,
  clock,
  onChange,
}: {
  label: string;
  at: number;
  clock: Clock;
  onChange: (at: number) => void;
}): ReactElement {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="type-label-01 text-field-label">{label}</span>
      <DateTimePicker
        aria-label={label}
        value={new Date(at)}
        onValueChange={(next) => next && onChange(next.getTime())}
        timeZone={clock.timeZone}
        step={15}
        hourCycle={clock.hourCycle}
      />
    </div>
  );
}
