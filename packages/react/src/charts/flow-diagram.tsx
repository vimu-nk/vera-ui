import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { useWidth } from "../lib/use-width";
import { useWords } from "../lib/use-words";
import { appear, appears } from "./appear";
import { chartWords, flowDiagramWords } from "./chart.words";
import { type ChartColor, chartColor, colorAt } from "./colors";
import { Drawing, type DrawnChartProps, drawnMotion, useDrawn } from "./drawing";
import { type FlowLink, layoutFlow, type PlacedLink } from "./flow-layout";
import { drawnModel } from "./model";
import { writers } from "./words";

export type { FlowLink };

export interface FlowNode {
  id: string;
  /** In Title Case: "Salaries". @default the id */
  label?: string;
  color?: ChartColor;
  /** Holds it in a stage, from 0 on the left. @default one after what feeds it */
  stage?: number;
}

export interface FlowDiagramProps extends DrawnChartProps {
  /** How much goes from where to where. */
  links: readonly FlowLink[];
  /** Names, colors and stages, for the ones that need them. */
  nodes?: readonly FlowNode[];
  /** Names over the stages: ["Budget", "Department", "Kind of Cost"]. */
  stageNames?: readonly string[];
  /** @default 340 */
  height?: number;
  onSelect?: (id: string) => void;
}

const THICK = 14;

/**
 * How amounts split and join from stage to stage: a budget into departments, cargo from port to
 * port. Pointing at a place lights up everything that goes in and out of it.
 */
export function FlowDiagram({
  label,
  links,
  nodes: given = [],
  stageNames,
  height = 340,
  format = {},
  onSelect,
  className,
}: FlowDiagramProps): ReactElement {
  const words = useWords("flowDiagram", flowDiagramWords);
  const shared = useWords("chart", chartWords);
  const ids = [
    ...new Set([...given.map((node) => node.id), ...links.flatMap((link) => [link.from, link.to])]),
  ];
  const info = new Map(given.map((node) => [node.id, node]));
  const name = (id: string) => info.get(id)?.label ?? id;
  const { model, scope, settings } = useDrawn((s) => {
    const { short, share } = writers(format, s);
    const top = links.reduce<FlowLink | undefined>(
      (a, b) => (!a || b.value > a.value ? b : a),
      undefined,
    );
    const source = top
      ? links.filter((link) => link.from === top.from).reduce((sum, link) => sum + link.value, 0)
      : 0;
    return drawnModel(
      {
        label,
        xLabel: words.fromAndTo,
        series: [{ key: "value", name: shared.amount }],
        rows: links.map((link) => ({
          id: `${link.from} to ${link.to}`,
          label: words.link(name(link.from), name(link.to)),
          values: { value: link.value },
        })),
        format,
        takeaway: top
          ? words.largest(
              name(top.from),
              name(top.to),
              short(top.value),
              source > top.value ? share(top.value / source) : undefined,
            )
          : null,
      },
      s,
    );
  });
  const { full, short } = writers(format, settings);
  const [box, measured] = useWidth<HTMLDivElement>();
  const tall = scope.height ?? height;
  const fixed = Object.fromEntries(
    given.flatMap((node) => (node.stage === undefined ? [] : [[node.id, node.stage]])),
  );
  const flow = layoutFlow(ids, links, tall, 18, fixed);
  // Names need room between the stages, so on a phone the diagram is dragged sideways.
  const width = Math.max(measured || 640, (flow.stages - 1) * 140 + THICK);
  const step = flow.stages > 1 ? (width - THICK) / (flow.stages - 1) : 0;
  const x = (stage: number) => stage * step;
  const place = new Map(flow.nodes.map((node) => [node.id, node]));
  // A source keeps its color all the way; what it feeds takes the color of its largest source.
  const colors = new Map<string, ChartColor>();
  let fresh = 0;
  for (const node of [...flow.nodes].sort((a, b) => a.stage - b.stage)) {
    const own = info.get(node.id)?.color;
    const many = flow.nodes.filter((each) => each.stage === 0).length > 1;
    colors.set(node.id, own ?? (node.stage === 0 && !many ? "other" : colorAt(fresh)));
    if (!own && !(node.stage === 0 && !many)) fresh += 1;
  }
  const wash = (link: PlacedLink) => {
    const from = colors.get(link.from) ?? 1;
    return chartColor(from === "other" ? (colors.get(link.to) ?? 1) : from);
  };
  const ribbon = (link: PlacedLink) => {
    const a = x(place.get(link.from)?.stage ?? 0) + THICK + 1;
    const b = x(place.get(link.to)?.stage ?? 1) - 1;
    const mid = (a + b) / 2;
    const { y0, y1, size } = link;
    return `M${a},${y0}C${mid},${y0} ${mid},${y1} ${b},${y1}V${y1 + size}C${mid},${y1 + size} ${mid},${y0 + size} ${a},${y0 + size}Z`;
  };
  const sums = (id: string) => {
    const goes = flow.links.filter((link) => link.from === id);
    const comes = flow.links.filter((link) => link.to === id);
    const add = (list: readonly PlacedLink[]) => list.reduce((sum, link) => sum + link.value, 0);
    return { into: add(comes), out: add(goes) };
  };

  return (
    <Drawing
      model={model}
      scope={scope}
      className={className}
      onSelect={onSelect}
      marks={[
        ...flow.nodes.map((node) => {
          const { into, out } = sums(node.id);
          return {
            id: node.id,
            title: name(node.id),
            rows: [
              ...(into > 0
                ? [
                    {
                      key: "in",
                      name: words.comesIn,
                      value: full(into),
                      color: colors.get(node.id),
                    },
                  ]
                : []),
              ...(out > 0
                ? [
                    {
                      key: "out",
                      name: words.goesOut,
                      value: full(out),
                      color: colors.get(node.id),
                    },
                  ]
                : []),
            ],
            footer:
              into > 0 && out > 0 && into - out > into * 0.001
                ? words.staysHere(full(into - out))
                : undefined,
          };
        }),
        ...flow.links.map((link) => ({
          id: link.id,
          title: words.link(name(link.from), name(link.to)),
          rows: [{ key: "value", name: shared.amount, value: full(link.value) }],
        })),
      ]}
    >
      {(active) => {
        const near = (link: PlacedLink) =>
          active === null || active === link.id || active === link.from || active === link.to;
        const touched = (id: string) =>
          active === null ||
          active === id ||
          flow.links.some((link) => near(link) && (link.from === id || link.to === id));
        return (
          <div
            ref={box}
            {...(measured > 0 && width > measured
              ? // Something that scrolls must be reachable by keyboard.
                { role: "group", "aria-label": words.scrollable, tabIndex: 0 }
              : {})}
            // Words can stand out a little above and below: they get room, and no scrollbar.
            className={cn(
              "-my-1 min-w-0 overflow-y-hidden rounded-plot py-1 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
              measured > 0 && width > measured ? "overflow-x-auto" : "overflow-x-hidden",
            )}
          >
            <div style={{ width: measured ? width : undefined }} className="flex flex-col gap-2">
              {stageNames && (
                <div aria-hidden="true" className="relative h-5 type-helper-01 text-plot-tick">
                  {stageNames.slice(0, flow.stages).map((each, s) => (
                    <span
                      key={each}
                      style={{ left: s === flow.stages - 1 ? "100%" : x(s) }}
                      className={cn(
                        "absolute whitespace-nowrap",
                        s === flow.stages - 1 && "-translate-x-full",
                      )}
                    >
                      {each}
                    </span>
                  ))}
                </div>
              )}
              <div aria-hidden="true" className="relative" style={{ height: tall }}>
                <svg
                  width={width}
                  height={tall}
                  aria-hidden="true"
                  className={cn("absolute inset-0 overflow-visible", appears)}
                >
                  {flow.links.map((link) => (
                    <path
                      key={link.id}
                      data-mark={link.id}
                      d={ribbon(link)}
                      style={{ fill: wash(link) }}
                      className={cn(
                        "transition-opacity duration-moderate-01 reduced-motion:transition-none",
                        active === null ? "opacity-35" : near(link) ? "opacity-60" : "opacity-10",
                      )}
                    />
                  ))}
                </svg>
                {flow.nodes.map((node) => {
                  const end = node.stage === flow.stages - 1;
                  return (
                    <div
                      key={node.id}
                      data-mark={node.id}
                      style={{
                        left: x(node.stage),
                        top: node.y,
                        height: node.size,
                        width: THICK,
                        ...drawnMotion,
                      }}
                      className={cn(
                        "absolute transition-[top,height,opacity] reduced-motion:transition-none",
                        !touched(node.id) && "opacity-35",
                      )}
                    >
                      <span
                        style={{
                          backgroundColor: chartColor(colors.get(node.id) ?? 1),
                          ...appear("top", node.stage, flow.stages),
                        }}
                        className={cn("absolute inset-0 rounded-drawing", appears)}
                      />
                      <span
                        {...hint(name(node.id), { whenCut: true })}
                        style={{ maxWidth: Math.max(60, step - THICK - 24) }}
                        className={cn(
                          "absolute top-1/2 flex -translate-y-1/2 type-label-01 leading-tight whitespace-nowrap",
                          node.size > 22 ? "flex-col" : "gap-1.5",
                          end ? "end-full pe-2" : "start-full ps-2",
                          end && node.size > 22 && "items-end",
                        )}
                      >
                        <span className="max-w-full truncate text-plot-series-text">
                          {name(node.id)}
                        </span>
                        <span className="font-semibold text-plot-series-text tabular-nums">
                          {short(node.value)}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      }}
    </Drawing>
  );
}
