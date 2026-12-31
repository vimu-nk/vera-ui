import { cn } from "@vera-ui/react";
import {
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
import { equipmentBalanceWords } from "../words";

export interface DepotBalance {
  /** In Title Case: "New York". */
  name: string;
  /**
   * For each type, how many empties are left after the bookings ahead. Below zero there are not
   * enough.
   */
  balance: Readonly<Record<string, number>>;
}

export interface EquipmentBalanceProps extends Omit<DrawnChartProps, "format"> {
  /** One row for each. */
  depots: readonly DepotBalance[];
  /** The types in the order of the columns. @default every type that the depots name */
  types?: readonly string[];
  onSelect?: (depot: DepotBalance, type: string) => void;
}

/**
 * Empties to spare and empties short, for each depot and type of container. Bars to the right are
 * to spare, bars to the left are missing, and all share one scale, so a gap in one place can be
 * matched with a surplus in another.
 */
export function EquipmentBalance({
  label,
  depots,
  types: given,
  onSelect,
  className,
}: EquipmentBalanceProps): ReactElement {
  const words = useWords("equipmentBalance", equipmentBalanceWords);
  const [box, measured] = useWidth<HTMLDivElement>();
  const types = given ?? [...new Set(depots.flatMap((depot) => Object.keys(depot.balance)))];
  const cells = depots.flatMap((depot, d) =>
    types.map((type, t) => ({ id: `${d}-${t}`, depot, type, value: depot.balance[type] ?? null })),
  );
  const known = cells.filter(
    (cell): cell is typeof cell & { value: number } => cell.value !== null,
  );
  const { model, scope, settings } = useDrawn((s) => {
    const { full } = writers({}, s);
    const short = [...known].sort((a, b) => a.value - b.value)[0];
    const spare =
      short &&
      [...known].filter((cell) => cell.type === short.type).sort((a, b) => b.value - a.value)[0];
    return drawnModel(
      {
        label,
        xLabel: words.depot,
        series: types.map((type) => ({ key: type, name: type })),
        rows: depots.map((depot) => ({
          id: depot.name,
          label: depot.name,
          values: Object.fromEntries(types.map((type) => [type, depot.balance[type] ?? null])),
        })),
        format: { signed: true },
        takeaway:
          short && short.value < 0
            ? `${words.isShort(short.depot.name, full(-short.value), short.type)} ${
                spare && spare.value > 0
                  ? words.hasToSpare(spare.depot.name, full(spare.value))
                  : words.noneToSpare
              }`
            : words.enough,
      },
      s,
    );
  });
  const { full, signed } = writers({}, settings);
  const most = Math.max(1, ...known.map((cell) => Math.abs(cell.value)));
  const narrow = (measured || 800) < 520;
  const sums = types.map((type) =>
    known.filter((cell) => cell.type === type).reduce((sum, cell) => sum + cell.value, 0),
  );

  return (
    <Drawing
      name={words.name}
      model={model}
      scope={scope}
      className={className}
      onSelect={
        onSelect &&
        ((id) => {
          const hit = cells.find((cell) => cell.id === id);
          if (hit) onSelect(hit.depot, hit.type);
        })
      }
      marks={cells.map((cell) => ({
        id: cell.id,
        title: `${cell.depot.name}, ${cell.type}`,
        rows: [
          {
            key: "value",
            name: cell.value !== null && cell.value < 0 ? words.short : words.toSpare,
            value: cell.value === null ? null : full(Math.abs(cell.value)),
          },
        ],
      }))}
    >
      {(active) => {
        const here = active?.split("-").map(Number);
        return (
          <div
            ref={box}
            aria-hidden="true"
            className="grid"
            style={{
              gridTemplateColumns: `fit-content(34%) repeat(${types.length}, minmax(0, 1fr))`,
            }}
          >
            <span />
            {types.map((type, t) => (
              <span
                key={type}
                className={cn(
                  "flex items-end justify-center px-1 pb-2 text-center type-label-01",
                  here?.[1] === t ? "font-semibold text-plot-series-text" : "text-plot-tick",
                )}
              >
                {type}
              </span>
            ))}
            {depots.map((depot, d) => (
              <div key={depot.name} className="contents">
                <span
                  className={cn(
                    "flex min-w-0 items-center border-t border-plot-grid pe-4 type-label-01 text-plot-series-text",
                    here?.[0] === d && "font-semibold",
                  )}
                >
                  <span className="truncate">{depot.name}</span>
                </span>
                {types.map((type, t) => {
                  const id = `${d}-${t}`;
                  const value = depot.balance[type] ?? null;
                  const down = value !== null && value < 0;
                  const long = value === null ? 0 : (Math.abs(value) / most) * 50;
                  return (
                    <span
                      key={type}
                      data-mark={id}
                      // Too narrow for bars: the color says how much instead.
                      style={
                        narrow && value
                          ? {
                              backgroundColor: `color-mix(in oklab, ${down ? "var(--vera-drawing-bad)" : "var(--vera-color-interactive)"} ${Math.round(8 + (long / 50) * 30)}%, var(--vera-plot-surface))`,
                            }
                          : undefined
                      }
                      className={cn(
                        "relative flex h-12 flex-col justify-center border-t border-plot-grid px-1.5 transition-colors duration-fast-02",
                        narrow && "border-s border-s-(--vera-plot-surface)",
                        active === id &&
                          (narrow ? "z-1 outline-2 outline-drawing-active" : "bg-plot-band"),
                      )}
                    >
                      <span
                        className={cn(
                          "text-center type-label-01 tabular-nums",
                          down
                            ? cn("font-semibold", !narrow && "text-meter-text-danger")
                            : "text-plot-series-text",
                          value === 0 && "text-plot-note",
                        )}
                      >
                        {value === null ? "" : signed(value)}
                      </span>
                      {!narrow && (
                        <span className="relative mt-1 block h-2.5">
                          <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-plot-axis" />
                          <span
                            style={{
                              width: `${long}%`,
                              left: down ? `${50 - long}%` : "50%",
                              ...drawnMotion,
                            }}
                            className={cn(
                              "absolute inset-y-0 transition-[left,width] reduced-motion:transition-none",
                              down
                                ? "rounded-s-drawing bg-drawing-bad"
                                : "rounded-e-drawing bg-chart-categorical-01",
                            )}
                          />
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            ))}
            <span className="flex h-9 items-center border-t-2 border-plot-axis pe-4 type-label-01 font-semibold text-plot-series-text">
              {words.allDepots}
            </span>
            {types.map((type, t) => (
              <span
                key={type}
                className={cn(
                  "flex h-9 items-center justify-center border-t-2 border-plot-axis type-label-01 font-semibold tabular-nums",
                  (sums[t] ?? 0) < 0 ? "text-meter-text-danger" : "text-plot-series-text",
                )}
              >
                {signed(sums[t] ?? 0)}
              </span>
            ))}
          </div>
        );
      }}
    </Drawing>
  );
}
