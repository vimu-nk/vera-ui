import { cn } from "@vera-ui/react";
import {
  type ChartColor,
  ChartField,
  chartColor,
  Drawing,
  type DrawnChartProps,
  drawnModel,
  type FieldDirection,
  FieldHit,
  FieldValue,
  useDirection,
  useDrawn,
  writers,
} from "@vera-ui/react/chart-kit";
import { useWords } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import { SpotKey, useSpot } from "../lib/spot-key";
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
  /** Legs in rows or in columns. By default, whichever fits their names. */
  direction?: FieldDirection;
  onSelect?: (leg: VesselLeg) => void;
}

const MEASURES: { key: keyof LegAmounts; color: ChartColor }[] = [
  { key: "slots", color: 1 },
  { key: "weight", color: 2 },
  { key: "plugs", color: 3 },
];

/**
 * How full the vessel is between ports. Slots, weight and reefer plugs stand side by side, because
 * any one of them can run out first; the one closest to its limit carries the number.
 */
export function LegUtilization({
  label,
  legs,
  capacity,
  direction = "auto",
  onSelect,
  className,
}: LegUtilizationProps): ReactElement {
  const words = useWords("legUtilization", legUtilizationWords);
  const lit = useSpot();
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
  const { box, rows } = useDirection(
    direction,
    read.map((row) => ({ label: row.name })),
  );
  const top = Math.max(1, ...read.flatMap((row) => row.parts.map((part) => part.share)));
  // Past the line there is room for its number.
  const domain = [0, top + 0.14] as const;

  return (
    <Drawing
      name={words.name}
      model={model}
      scope={scope}
      className={className}
      onSelect={onSelect && ((id) => onSelect(legs[Number(id)] as VesselLeg))}
      header={
        <SpotKey
          label={words.canRunOut}
          state={lit}
          items={measures.map((measure) => ({
            key: measure.key,
            name: words[measure.key],
            color: chartColor(measure.color),
          }))}
        />
      }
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
          color: part.color,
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
        <div ref={box}>
          <ChartField
            rows={rows}
            slots={read.map((row) => ({ id: row.id, label: row.name }))}
            slotSize={measures.length * 11 + 18}
            height={scope.height ?? 260}
            domain={domain}
            ticks={[0, 0.25, 0.5, 0.75, 1]}
            tick={(value) => share(value)}
            lines={[{ at: 1, label: words.full, tone: "danger" }]}
          >
            {(slot, place, i) => {
              const row = read[i] as (typeof read)[number];
              const many = row.parts.length;
              const step = rows ? 11 : 20;
              // The number stands at the end of the bar it belongs to.
              const off = row.tight
                ? (row.parts.indexOf(row.tight) - (many - 1) / 2) * step - 1
                : 0;
              return (
                <>
                  <FieldHit id={slot.id} active={active} />
                  {row.parts.map((part, n) => {
                    const first = part === row.tight;
                    const quiet = lit.spot ? lit.spot !== part.key : !first;
                    const color = chartColor(part.color);
                    const across = (n - many / 2) * step;
                    return (
                      <span
                        key={part.key}
                        style={{
                          ...place.span(0, part.share),
                          backgroundColor: quiet
                            ? `color-mix(in oklab, ${color} 42%, var(--vera-plot-surface))`
                            : color,
                          ...(rows
                            ? { top: `calc(50% + ${across}px)`, height: 9 }
                            : { left: `calc(50% + ${across}px)`, width: 18 }),
                        }}
                        className={cn(
                          "pointer-events-none absolute rounded-drawing",
                          "transition-[left,bottom,width,height,background-color] reduced-motion:transition-none",
                        )}
                      />
                    );
                  })}
                  {row.tight && (
                    <FieldValue
                      place={{
                        ...place,
                        point: (at) => ({
                          ...place.point(at),
                          ...(rows ? { marginTop: off } : { marginLeft: off }),
                        }),
                      }}
                      at={row.tight.share}
                    >
                      {share(row.tight.share)}
                    </FieldValue>
                  )}
                </>
              );
            }}
          </ChartField>
        </div>
      )}
    </Drawing>
  );
}
