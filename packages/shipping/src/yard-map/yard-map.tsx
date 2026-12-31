import { Diamond, Snowflake, Warning, X } from "@phosphor-icons/react";
import { Button, cn, Icon } from "@vera-ui/react";
import {
  Drawing,
  type DrawnChartProps,
  drawnModel,
  StandAlone,
  StepKey,
  type StepScale,
  stepFill,
  stepScale,
  useDrawn,
  useWidth,
  writers,
} from "@vera-ui/react/chart-kit";
import { useWords } from "@vera-ui/react/kit";
import { type ReactElement, useState } from "react";
import { soften } from "../lib/paint";
import { listed } from "../lib/write";
import { shippingWords, yardMapWords } from "../words";
import { YardBlock } from "./yard-block";

/** A box on the map, in units of your own: meters, or squares on paper. */
export interface YardPlace {
  /** How far from the left. */
  x: number;
  /** How far from the top. */
  y: number;
  /** How wide it is, in the same unit. */
  width: number;
  /** How tall it is on the drawing. */
  height: number;
}

export interface YardBlockInfo extends YardPlace {
  /** "A1" */
  name: string;
  /** What it is for. Reefer and dangerous goods blocks carry a mark. @default "dry" */
  kind?: "dry" | "reefer" | "dangerous" | "empty";
  /** How many containers fit. */
  capacity: number;
  /** How many are there now. */
  containers: number;
  /** How many stand on each spot, for its own drawing: a list for every bay, a number for every row. */
  stacks?: readonly (readonly number[])[];
  /** How high the cranes can stack there. @default 5 */
  tiers?: number;
}

export interface YardLandmark extends YardPlace {
  label: string;
  /** What it is, which decides how it's drawn. @default "building" */
  kind?: "water" | "road" | "building" | "vessel";
}

export interface YardMapProps extends Omit<DrawnChartProps, "format"> {
  /** The blocks of the yard, each with its place. */
  blocks: readonly YardBlockInfo[];
  /** What people know their way by: the quay, the gate, the workshop. */
  landmarks?: readonly YardLandmark[];
  /** From here on a block is too full to work quickly, because boxes stand in each other's way. @default 0.85 */
  limit?: number;
  /** The name of the open block, when you control it. */
  selected?: string | null;
  /** Called with the name of the block that people open, or `null`. */
  onSelectedChange?: (name: string | null) => void;
}

/** The terminal from above: every yard block with its stacks, darker where they stand higher. Pick one to look inside. */
export function YardMap({
  label,
  blocks,
  landmarks = [],
  limit = 0.85,
  selected: controlled,
  onSelectedChange,
  className,
}: YardMapProps): ReactElement {
  const words = useWords("yardMap", yardMapWords);
  const common = useWords("shipping", shippingWords);
  const [own, setOwn] = useState<string | null>(null);
  const selected = controlled === undefined ? own : controlled;
  const [box, measured] = useWidth<HTMLDivElement>();
  const choose = (name: string | null) => {
    setOwn(name);
    onSelectedChange?.(name);
  };
  const read = blocks.map((block) => ({
    block,
    share: block.capacity ? block.containers / block.capacity : 0,
  }));
  const { model, scope, settings } = useDrawn((s) => {
    const { full, share } = writers({}, s);
    const total = blocks.reduce((sum, block) => sum + block.containers, 0);
    const room = blocks.reduce((sum, block) => sum + block.capacity, 0);
    const tight = read.filter((each) => each.share >= limit).sort((a, b) => b.share - a.share);
    return drawnModel(
      {
        label,
        xLabel: words.block,
        series: [
          { key: "containers", name: common.containers },
          { key: "capacity", name: words.roomFor },
          { key: "share", name: words.full, write: (value) => share(value) },
        ],
        rows: read.map((each) => ({
          id: each.block.name,
          label: `${each.block.name}, ${words[each.block.kind ?? "dry"]}`,
          values: {
            containers: each.block.containers,
            capacity: each.block.capacity,
            share: each.share,
          },
        })),
        takeaway: [
          words.isFull(share(room ? total / room : 0), full(total)),
          tight.length > 4
            ? words.manyOver(tight.length, share(limit))
            : tight.length > 0 &&
              words.blocksOver(
                listed(
                  tight.map((each) => each.block.name),
                  common,
                ),
                tight.length,
                share(limit),
              ),
        ]
          .filter(Boolean)
          .join(" "),
      },
      s,
    );
  });
  const { full, share } = writers({}, settings);
  const every: readonly YardPlace[] = [...blocks, ...landmarks];
  const wide = Math.max(1, ...every.map((place) => place.x + place.width));
  const high = Math.max(1, ...every.map((place) => place.y + place.height));
  const width = measured || 800;
  // A wide yard stays readable on a phone, where it is drawn taller than it is.
  const tall = scope.height ?? Math.max((width * high) / wide, Math.min(300, high * 24));
  const scale = soften(stepScale([0, 1]));
  const place = (at: YardPlace) => ({
    left: `${(at.x / wide) * 100}%`,
    top: `${(at.y / high) * 100}%`,
    width: `${(at.width / wide) * 100}%`,
    height: `${(at.height / high) * 100}%`,
  });
  const open = blocks.find((block) => block.name === selected);

  return (
    <div className={cn("flex min-w-0 flex-col gap-5", className)}>
      <Drawing
        name={words.name}
        model={model}
        scope={scope}
        onSelect={(id) => choose(id === selected ? null : id)}
        marks={read.map(({ block, share: filled }) => ({
          id: block.name,
          title: `${words.blockNamed(block.name)}, ${words[block.kind ?? "dry"]}`,
          rows: [
            { key: "share", name: words.full, value: share(filled) },
            {
              key: "containers",
              name: common.containers,
              value: common.of(full(block.containers), full(block.capacity)),
            },
          ],
          footer: filled >= limit ? words.tooFull : block.stacks ? words.lookInside : undefined,
        }))}
        footer={
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
            <StepKey scale={scale} tick={(value) => share(value)} caption={words.full} />
            <span className="flex items-center gap-1.5 type-helper-01 text-plot-tick">
              <Icon icon={Warning} size={14} weight="fill" className="text-drawing-bad" />
              {words.over(share(limit))}
            </span>
          </div>
        }
      >
        {(active) => (
          <div
            ref={box}
            aria-hidden="true"
            className="relative overflow-hidden rounded-container bg-shipping-ground"
            style={{ height: tall }}
          >
            {landmarks.map((mark) => {
              const kind = mark.kind ?? "building";
              const w = (mark.width / wide) * width;
              const h = (mark.height / high) * tall;
              const turned = h > w * 1.6;
              return (
                <span
                  key={mark.label}
                  style={place(mark)}
                  className={cn(
                    "absolute flex items-center justify-center overflow-hidden type-helper-01 text-plot-note",
                    kind === "water" && "bg-shipping-water",
                    kind === "building" &&
                      "rounded-drawing border border-shipping-place-line bg-shipping-place",
                    // Alongside the quay, with the bow to the right.
                    kind === "vessel" &&
                      "bg-shipping-vessel text-plot-series-text [clip-path:polygon(0_14%,2%_0,86%_0,95%_18%,100%_50%,95%_82%,86%_100%,2%_100%,0_86%)]",
                    kind === "road" && "border-dashed border-plot-axis/50",
                    kind === "road" && (turned ? "border-x" : "border-y"),
                  )}
                >
                  <span className={cn("whitespace-nowrap", turned && "-rotate-90")}>
                    {(turned ? h : w) > mark.label.length * 6 + 6 ? mark.label : ""}
                  </span>
                </span>
              );
            })}
            {read.map(({ block, share: filled }) => {
              const on = active === block.name;
              const w = (block.width / wide) * width;
              const h = (block.height / high) * tall;
              const over = filled >= limit;
              const mark =
                block.kind === "reefer" ? Snowflake : block.kind === "dangerous" ? Diamond : null;
              return (
                <span
                  key={block.name}
                  data-mark={block.name}
                  style={place(block)}
                  className={cn(
                    "absolute flex flex-col rounded-drawing bg-shipping-place outline-1 outline-shipping-place-line",
                    over && "outline-drawing-bad",
                    (on || selected === block.name) &&
                      "z-1 outline-2 outline-offset-1 outline-drawing-active",
                  )}
                >
                  {h > 26 && w > 22 && (
                    <span
                      className={cn(
                        "flex shrink-0 items-center justify-between gap-1 overflow-hidden type-label-01 whitespace-nowrap text-plot-series-text",
                        h > 60 ? "h-6 px-1.5" : "h-4 px-0.5 text-[11px]",
                      )}
                    >
                      <span className="flex items-center gap-1 font-semibold">
                        {block.name}
                        {mark && w > 64 && <Icon icon={mark} size={12} weight="bold" />}
                      </span>
                      {w > 56 && (
                        <span
                          className={cn(
                            "flex items-center gap-1 tabular-nums",
                            over && "font-semibold text-meter-text-danger",
                          )}
                        >
                          {over && w > 72 && <Icon icon={Warning} size={12} weight="fill" />}
                          {share(filled)}
                        </span>
                      )}
                    </span>
                  )}
                  {block.stacks ? (
                    <Stacks stacks={block.stacks} tiers={block.tiers ?? 5} scale={scale} />
                  ) : (
                    <span
                      style={{ backgroundColor: stepFill(scale, filled) }}
                      className="m-0.5 min-h-0 flex-1 rounded-[2px]"
                    />
                  )}
                </span>
              );
            })}
          </div>
        )}
      </Drawing>
      {open?.stacks && scope.view === "chart" && (
        <section
          aria-label={words.blockNamed(open.name)}
          className="flex animate-enter flex-col gap-3 border-t border-plot-grid pt-4 reduced-motion:animate-none"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="type-heading-compact-02 text-plot-series-text">
              {words.blockNamed(open.name)}, {words[open.kind ?? "dry"]}
            </h3>
            <Button
              variant="ghost"
              size="sm"
              startIcon={<Icon icon={X} />}
              onClick={() => choose(null)}
            >
              {words.close}
            </Button>
          </div>
          <StandAlone>
            <YardBlock
              label={words.blockNamed(open.name)}
              stacks={open.stacks}
              tiers={open.tiers ?? 5}
            />
          </StandAlone>
        </section>
      )}
    </div>
  );
}

/** Every spot in the block from above, darker where the stack is higher. One path for each step. */
function Stacks({
  stacks,
  tiers,
  scale,
}: {
  stacks: readonly (readonly number[])[];
  tiers: number;
  scale: StepScale;
}): ReactElement {
  const paths = new Map<string, string>();
  stacks.forEach((bay, x) => {
    bay.forEach((count, y) => {
      if (count <= 0) return;
      const fill = stepFill(scale, count / tiers);
      paths.set(fill, `${paths.get(fill) ?? ""}M${x + 0.06} ${y + 0.06}h.88v.88h-.88z`);
    });
  });
  return (
    <svg
      viewBox={`0 0 ${Math.max(1, stacks.length)} ${Math.max(1, ...stacks.map((bay) => bay.length))}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="m-0.5 min-h-0 flex-1"
    >
      {[...paths].map(([fill, path]) => (
        <path key={fill} d={path} style={{ fill }} />
      ))}
    </svg>
  );
}
