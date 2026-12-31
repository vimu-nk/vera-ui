import { cn } from "@vera-ui/react";
import {
  type ChartColor,
  Drawing,
  type DrawnChartProps,
  drawnModel,
  drawnMotion,
  useDrawn,
  useWidth,
  writers,
} from "@vera-ui/react/chart-kit";
import { useWords } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import { legUtilizationWords } from "../words";

/** What can run out on a vessel. */
export interface LegAmounts {
  /** Container slots, in TEU. */
  slots: number;
  /** Cargo and containers, in tonnes. */
  weight?: number;
  /** Reefer plugs. */
  plugs?: number;
}

export interface VesselLeg {
  /** In Title Case: "New York". */
  from: string;
  /** The port at the end of the leg. */
  to: string;
  /** What is on board on this leg. */
  used: LegAmounts;
  /** What fits on this leg, when it is less than usual: a shallow port. */
  capacity?: Partial<LegAmounts>;
}

export interface LegUtilizationProps extends Omit<DrawnChartProps, "format"> {
  /** In the order she sails them. */
  legs: readonly VesselLeg[];
  /** What the vessel can take. */
  capacity: LegAmounts;
  onSelect?: (leg: VesselLeg) => void;
}

const MEASURES: { key: keyof LegAmounts; color: ChartColor }[] = [
  { key: "slots", color: 1 },
  { key: "weight", color: 2 },
  { key: "plugs", color: 3 },
];
/** From here on there is hardly anything left to sell. */
const NEARLY = 0.95;

/**
 * How full the vessel is between ports. Slots, weight and reefer plugs can each run out first, so
 * every leg has one bar for the one closest to its limit, with its name, and the others in words.
 */
export function LegUtilization({
  label,
  legs,
  capacity,
  onSelect,
  className,
}: LegUtilizationProps): ReactElement {
  const words = useWords("legUtilization", legUtilizationWords);
  const [box, measured] = useWidth<HTMLDivElement>();
  const measures = MEASURES.filter((each) => capacity[each.key] !== undefined);
  const read = legs.map((leg, i) => {
    const parts = measures.flatMap((measure) => {
      const used = leg.used[measure.key];
      const room = leg.capacity?.[measure.key] ?? capacity[measure.key];
      return used === undefined || !room ? [] : [{ ...measure, used, room, share: used / room }];
    });
    const tight = parts.reduce<(typeof parts)[number] | undefined>(
      (a, b) => (!a || b.share > a.share ? b : a),
      undefined,
    );
    return { id: String(i), leg, name: words.fromTo(leg.from, leg.to), parts, tight };
  });
  const { model, scope, settings } = useDrawn((s) => {
    const { share } = writers({}, s);
    const worst = read.reduce<(typeof read)[number] | undefined>(
      (a, b) => (!a || (b.tight?.share ?? 0) > (a.tight?.share ?? 0) ? b : a),
      undefined,
    );
    const slots = worst?.parts.find((part) => part.key === "slots");
    return drawnModel(
      {
        label,
        xLabel: words.leg,
        series: measures.map((measure) => ({
          key: measure.key,
          name: words[measure.key],
          color: measure.color,
          write: (value) => share(value),
        })),
        rows: read.map((row) => ({
          id: row.id,
          label: row.name,
          values: Object.fromEntries(row.parts.map((part) => [part.key, part.share])),
        })),
        format: { type: "percent" },
        takeaway: worst?.tight
          ? worst.tight.key === "slots"
            ? words.fullestBySlots(worst.name, share(worst.tight.share))
            : (worst.tight.key === "weight" ? words.fullestByWeight : words.fullestByPlugs)(
                worst.name,
                share(worst.tight.share),
                slots && share(slots.share),
              )
          : null,
      },
      s,
    );
  });
  const { full, share } = writers({}, settings);
  const narrow = (measured || 800) < 560;
  const told = ({ key, share: filled }: { key: keyof LegAmounts; share: number }) =>
    filled > 1
      ? words.over(words[key], share(filled - 1))
      : filled === 1
        ? words.isFull(words[key])
        : filled >= NEARLY
          ? words.nearlyFull(words[key])
          : words[key];

  return (
    <Drawing
      name={words.name}
      model={model}
      scope={scope}
      className={className}
      onSelect={onSelect && ((id) => onSelect(legs[Number(id)] as VesselLeg))}
      marks={read.map((row) => ({
        id: row.id,
        title: row.name,
        rows: row.parts.map((part) => ({
          key: part.key,
          name: words[part.key],
          value: words.used(
            share(part.share),
            full(part.used),
            full(part.room),
            words[`${part.key}Unit`],
          ),
        })),
        footer:
          row.tight &&
          (row.tight.key === "slots"
            ? words.slotsRunOut
            : row.tight.key === "weight"
              ? words.weightRunsOut
              : words.plugsRunOut),
      }))}
    >
      {(active) => (
        <div
          ref={box}
          aria-hidden="true"
          className={cn(
            "grid gap-x-5",
            narrow
              ? "grid-cols-[minmax(0,1fr)_auto]"
              : "grid-cols-[fit-content(34%)_minmax(0,1fr)_auto]",
          )}
        >
          {read.map(({ id, name, parts, tight }) => (
            <div
              key={id}
              data-mark={id}
              className={cn(
                "col-span-full grid grid-cols-subgrid gap-y-1.5 border-t border-plot-grid py-3 transition-colors duration-fast-02 first:border-t-0",
                active === id && "bg-plot-band",
              )}
            >
              <span
                className={cn(
                  "type-body-compact-01 text-plot-series-text",
                  narrow && "col-span-full",
                )}
              >
                {name}
              </span>
              <span className="flex min-w-0 flex-col gap-1.5">
                <span className="flex h-lh items-center type-body-compact-01">
                  <span className="h-3 w-full overflow-hidden rounded-drawing bg-meter-track">
                    <span
                      style={{ width: `${Math.min(1, tight?.share ?? 0) * 100}%`, ...drawnMotion }}
                      className={cn(
                        "block h-full transition-[width] reduced-motion:transition-none",
                        tight && tight.share > 1
                          ? "bg-meter-fill-danger"
                          : "bg-chart-categorical-01",
                      )}
                    />
                  </span>
                </span>
                <span className="flex flex-wrap gap-x-4 type-helper-01 text-plot-note tabular-nums">
                  {parts
                    .filter((part) => part !== tight)
                    .map((part) => (
                      <span key={part.key}>{words.part(words[part.key], share(part.share))}</span>
                    ))}
                </span>
              </span>
              {tight && (
                <span className="flex flex-col gap-1.5">
                  <span className="type-body-compact-01 font-semibold text-plot-series-text tabular-nums">
                    {share(tight.share)}
                  </span>
                  <span
                    className={cn(
                      "type-helper-01",
                      tight.share > 1 ? "font-semibold text-meter-text-danger" : "text-plot-note",
                    )}
                  >
                    {told(tight)}
                  </span>
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </Drawing>
  );
}
