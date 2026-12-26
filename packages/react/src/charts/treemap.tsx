import { CaretRight } from "@phosphor-icons/react";
import { type ReactElement, useState } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWidth } from "../lib/use-width";
import { useWords } from "../lib/use-words";
import { chartWords, treemapWords } from "./chart.words";
import { type ChartColor, chartColor, colorAt } from "./colors";
import { Drawing, type DrawnChartProps, drawnMotion, useDrawn } from "./drawing";
import { drawnModel } from "./model";
import { writers } from "./words";

export interface TreemapItem {
  /** In Title Case: "Engineering". */
  label: string;
  /** Left out for a group, which is as big as what is in it. */
  value?: number;
  /** What the group is made of. */
  children?: readonly TreemapItem[];
  color?: ChartColor;
}

export interface TreemapProps extends DrawnChartProps {
  items: readonly TreemapItem[];
  /** Names the whole, where people come back to: "All Spending". @default "All" */
  allLabel?: string;
  /** @default 320 */
  height?: number;
  /** Called with the names from the group down to the tile. */
  onSelect?: (path: readonly string[]) => void;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
const GAP = 3;
const HEAD = 24;

export const amountOf = (item: TreemapItem): number =>
  item.children?.length
    ? item.children.reduce((sum, child) => sum + amountOf(child), 0)
    : Math.max(0, item.value ?? 0);

/** Fills a box with tiles as close to square as they can be (Bruls, Huizing and van Wijk). */
export function squarify(values: readonly number[], box: Box): Box[] {
  const total = values.reduce((sum, value) => sum + value, 0);
  const out: Box[] = [];
  if (total <= 0) return values.map(() => ({ ...box, w: 0, h: 0 }));
  const areas = values.map((value) => (value / total) * box.w * box.h);
  let { x, y, w, h } = box;
  let i = 0;
  while (i < areas.length) {
    const side = Math.max(1e-6, Math.min(w, h));
    let row: number[] = [];
    let worst = Number.POSITIVE_INFINITY;
    while (i + row.length < areas.length) {
      const next = [...row, areas[i + row.length] as number];
      const sum = next.reduce((a, b) => a + b, 0) || 1e-9;
      const now = Math.max(
        ...next.map((area) => {
          const thick = sum / side;
          const long = area / thick || 1e-9;
          return Math.max(thick / long, long / thick);
        }),
      );
      if (now > worst) break;
      worst = now;
      row = next;
    }
    const sum = row.reduce((a, b) => a + b, 0);
    const thick = sum / side;
    let at = 0;
    for (const area of row) {
      const long = thick > 0 ? area / thick : 0;
      out.push(w >= h ? { x, y: y + at, w: thick, h: long } : { x: x + at, y, w: long, h: thick });
      at += long;
    }
    if (w >= h) {
      x += thick;
      w -= thick;
    } else {
      y += thick;
      h -= thick;
    }
    i += row.length;
  }
  return out;
}

/**
 * Parts of a whole as tiles, with groups inside groups. Pressing a group's name opens it over the
 * whole space, and the path above leads back.
 */
export function Treemap({
  label,
  items,
  allLabel,
  height = 320,
  format = {},
  onSelect,
  className,
}: TreemapProps): ReactElement {
  const words = useWords("treemap", treemapWords);
  const shared = useWords("chart", chartWords);
  const [path, setPath] = useState<readonly string[]>([]);
  const [box, measured] = useWidth<HTMLDivElement>();
  const width = measured || 640;
  const total = items.reduce((sum, item) => sum + amountOf(item), 0) || 1;
  const { model, scope, settings } = useDrawn((s) => {
    const { short, share } = writers(format, s);
    const order = [...items].sort((a, b) => amountOf(b) - amountOf(a));
    const top = order[0];
    const leaves = (item: TreemapItem, names: string[]): { id: string; value: number }[] =>
      item.children?.length
        ? item.children.flatMap((child) => leaves(child, [...names, child.label]))
        : [{ id: names.join(", "), value: amountOf(item) }];
    return drawnModel(
      {
        label,
        series: [
          { key: "value", name: shared.amount },
          { key: "share", name: shared.share, write: (v) => share(v, 1) },
        ],
        rows: order
          .flatMap((item) => leaves(item, [item.label]))
          .map((leaf) => ({
            id: leaf.id,
            label: leaf.id,
            values: { value: leaf.value, share: leaf.value / total },
          })),
        format,
        takeaway: top
          ? words.largest(top.label, short(amountOf(top)), share(amountOf(top) / total))
          : null,
      },
      s,
    );
  });
  const { full, short, share } = writers(format, settings);
  const tall = scope.height ?? height;

  // Where people are now: a group opened over the whole space, or the top.
  let here: readonly TreemapItem[] = items;
  let paint: ChartColor | undefined;
  const open: string[] = [];
  for (const name of path) {
    const at = here.findIndex((item) => item.label === name);
    const group = here[at];
    if (!group?.children?.length) break;
    paint ??= group.color ?? colorAt(at);
    open.push(name);
    here = group.children;
  }
  const sorted = here
    .map((item, i) => ({
      item,
      color: paint ?? item.color ?? colorAt(i),
      value: amountOf(item),
    }))
    .filter((each) => each.value > 0)
    .sort((a, b) => b.value - a.value);
  const places = squarify(
    sorted.map((each) => each.value),
    { x: 0, y: 0, w: width, h: tall },
  );
  const tiles: {
    id: string;
    names: string[];
    value: number;
    color: ChartColor;
    box: Box;
    group: boolean;
  }[] = [];
  const heads: { names: string[]; value: number; box: Box; color: ChartColor }[] = [];
  sorted.forEach((each, i) => {
    const place = places[i] as Box;
    const names = [...open, each.item.label];
    const kids = each.item.children ?? [];
    if (kids.length > 0 && place.w > 90 && place.h > 70) {
      heads.push({ names, value: each.value, box: place, color: each.color });
      const inside = kids
        .map((item) => ({ item, value: amountOf(item) }))
        .filter((kid) => kid.value > 0)
        .sort((a, b) => b.value - a.value);
      squarify(
        inside.map((kid) => kid.value),
        { x: place.x + GAP, y: place.y + HEAD, w: place.w - GAP * 2, h: place.h - HEAD - GAP },
      ).forEach((spot, k) => {
        const kid = inside[k] as (typeof inside)[number];
        const own = [...names, kid.item.label];
        tiles.push({
          id: own.join(" / "),
          names: own,
          value: kid.value,
          color: each.color,
          box: spot,
          group: Boolean(kid.item.children?.length),
        });
      });
    } else {
      tiles.push({
        id: names.join(" / "),
        names,
        value: each.value,
        color: each.color,
        box: place,
        group: kids.length > 0,
      });
    }
  });
  const whole = sorted.reduce((sum, each) => sum + each.value, 0);
  const nested = items.some((item) => item.children?.length);
  const crumb =
    "cursor-pointer rounded-plot px-1 text-plot-series-text underline decoration-plot-axis underline-offset-2 outline-none hover:bg-plot-key-background-hover focus-visible:outline-2 focus-visible:outline-focus";

  return (
    <Drawing
      model={model}
      scope={scope}
      className={className}
      onSelect={
        onSelect || nested
          ? (id) => {
              const tile = tiles.find((each) => each.id === id);
              if (tile?.group) setPath(tile.names);
              else if (tile) onSelect?.(tile.names);
            }
          : undefined
      }
      header={
        nested && (
          <nav
            aria-label={words.path(label ?? words.label)}
            className="flex min-h-6 flex-wrap items-center gap-1 type-label-01"
          >
            {[allLabel ?? words.all, ...open].map((name, i) => (
              <span key={name} className="flex items-center gap-1">
                {i > 0 && <Icon icon={CaretRight} size={12} className="text-plot-note" />}
                {i < open.length ? (
                  <button type="button" onClick={() => setPath(open.slice(0, i))} className={crumb}>
                    {name}
                  </button>
                ) : (
                  <span className="px-1 font-semibold text-plot-series-text">{name}</span>
                )}
              </span>
            ))}
            <span className="ps-1 text-plot-note tabular-nums">{full(whole)}</span>
          </nav>
        )
      }
      marks={tiles.map((tile) => ({
        id: tile.id,
        title: tile.names.join(", "),
        rows: [{ key: "value", name: shared.amount, value: full(tile.value), color: tile.color }],
        footer: `${words.ofTotal(share(tile.value / total))}${tile.group ? `. ${words.pressToOpen}` : ""}`,
      }))}
    >
      {(active) => (
        <div ref={box} className="relative" style={{ height: tall }}>
          {heads.map((head) => (
            <div
              key={head.names.join(" / ")}
              style={{
                left: head.box.x,
                top: head.box.y,
                width: head.box.w - GAP,
                height: head.box.h - GAP,
                ...drawnMotion,
              }}
              className="absolute rounded-plot bg-drawing-group transition-[left,top,width,height] reduced-motion:transition-none"
            >
              <button
                type="button"
                onClick={() => setPath(head.names)}
                className="flex h-6 w-full cursor-pointer items-center gap-1.5 rounded-plot px-2 text-start type-label-01 outline-none hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: chartColor(head.color) }}
                  className="size-2 shrink-0 rounded-[2px]"
                />
                <span className="sr-only">{words.open}</span>
                <span className="min-w-0 truncate font-semibold text-plot-series-text">
                  {head.names.at(-1)}
                </span>
                {head.box.w >
                60 + (String(head.names.at(-1)).length + short(head.value).length) * 6.6 ? (
                  <span className="ms-auto whitespace-nowrap text-drawing-group-text tabular-nums">
                    {short(head.value)}
                  </span>
                ) : (
                  <span className="sr-only">{short(head.value)}</span>
                )}
              </button>
            </div>
          ))}
          {tiles.map((tile) => {
            const w = tile.box.w - GAP;
            const h = tile.box.h - GAP;
            const color = chartColor(tile.color);
            return (
              <div
                key={tile.id}
                data-mark={tile.id}
                aria-hidden="true"
                style={{
                  left: tile.box.x,
                  top: tile.box.y,
                  width: Math.max(1, w),
                  height: Math.max(1, h),
                  backgroundColor: `color-mix(in oklab, ${color} ${active === tile.id ? 46 : 28}%, var(--vera-plot-surface))`,
                  borderColor: color,
                  ...drawnMotion,
                }}
                className={cn(
                  "absolute animate-chip overflow-hidden rounded-drawing type-label-01 text-plot-series-text reduced-motion:animate-none",
                  "transition-[left,top,width,height,background-color] reduced-motion:transition-none",
                  h > 14 && w > 14 ? "border-s-4" : "border-s-2",
                )}
              >
                {w > 44 && h > 20 && (
                  <span className="block truncate px-1.5 pt-1 leading-tight">
                    {tile.names.at(-1)}
                  </span>
                )}
                {w > 20 + short(tile.value).length * 6.8 && h > 38 && (
                  <span className="block truncate px-1.5 font-semibold tabular-nums">
                    {short(tile.value)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Drawing>
  );
}
