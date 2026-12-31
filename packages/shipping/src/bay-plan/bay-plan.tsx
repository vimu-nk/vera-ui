import { ArrowsOut, Diamond, Snowflake } from "@phosphor-icons/react";
import { cn, Icon, SegmentedControl } from "@vera-ui/react";
import {
  chartColor,
  Drawing,
  type DrawnChartProps,
  type DrawnMark,
  drawnModel,
  readValues,
  resolveLocale,
  StepKey,
  stepFill,
  stepScale,
  stepText,
  useDrawn,
  useWidth,
  writers,
} from "@vera-ui/react/chart-kit";
import { useWords, writeCount } from "@vera-ui/react/kit";
import { type ReactElement, useState } from "react";
import {
  CONTAINER_KINDS,
  containerKind,
  containerLength,
  KIND_WORDS,
  type Port,
  shortPort,
} from "../lib/cargo";
import { paintAt } from "../lib/paint";
import { SpotKey, useSpot } from "../lib/spot-key";
import { readSlot, rowNames, type Slot, tierNumbers, writeSlot } from "../lib/stow";
import { tonnes } from "../lib/write";
import { bayPlanWords, containerKindWords, shippingWords } from "../words";

export type StowMove = "load" | "discharge" | "restow" | "stay";
export type BayColor = "port" | "weight" | "type" | "move";

export interface StowedContainer {
  /** Its slot, as on the stowage plan: "0140882" is bay 14, row 08, tier 82. */
  position: string;
  /** "VERU 482910 6" */
  number?: string;
  /** Where it leaves the vessel, as a port code: "SGSIN". */
  port?: string;
  /** With its cargo, in tonnes. */
  weight?: number;
  /** ISO size and type code: "22G1", "45R1". Marks reefers by itself. */
  iso?: string;
  /** What happens to it in this port. */
  move?: StowMove;
  /** The IMDG class of dangerous goods: "3", "5.1". */
  dangerous?: string;
  /** Wider, longer or higher than a container. */
  oversize?: boolean;
}

export interface BaySection {
  /** How many rows it has, or a number for each tier from the bottom up, where the hull narrows. */
  rows: number | readonly number[];
  /** How many containers high it goes. @default as many as `rows` lists */
  tiers?: number;
  /** The number of the lowest tier. @default 82 on deck, 2 in the hold */
  firstTier?: number;
}

export interface BayPlanProps extends Omit<DrawnChartProps, "format"> {
  /** Even for a 40 ft bay. Its two 20 ft bays then share the drawing, forward on the left. */
  bay: number;
  /** The shape of the bay on deck. */
  deck?: BaySection;
  /** The shape of the bay below deck. */
  hold?: BaySection;
  /** Everything that stands in this bay. */
  containers: readonly StowedContainer[];
  /** The ports in the order the vessel calls, so each keeps its color in every bay. */
  ports?: readonly Port[];
  /** What the colors stand for, when you control it. */
  colorBy?: BayColor;
  /** What the colors stand for at the start. @default "port" */
  defaultColorBy?: BayColor;
  /** Called when people choose another meaning for the colors. */
  onColorByChange?: (colorBy: BayColor) => void;
  /** Lets people choose what the colors stand for. @default true */
  colorChoice?: boolean;
  /** The most that one stack may weigh, in tonnes. */
  stackLimits?: { deck?: number; hold?: number };
  onSelect?: (container: StowedContainer) => void;
}

const MOVES: Record<StowMove, string> = {
  discharge: chartColor(1),
  load: chartColor(6),
  restow: chartColor(2),
  stay: chartColor("other"),
};
const CHOICES: readonly BayColor[] = ["port", "weight", "type", "move"];

/** The containers that stand on each other, on deck or in the hold. */
interface Stack {
  key: string;
  row: string;
  deck: boolean;
  /** In tonnes. */
  weight: number;
}

interface Place {
  id: string;
  slot: Slot;
  deck: boolean;
  /** Which half of a 40 ft slot: a 20 ft container forward or aft. */
  half: 0 | 1 | null;
  x: number;
  y: number;
  container: StowedContainer | null;
}

/**
 * One bay of a vessel, seen from the stern: every container in its slot, on deck and in the hold,
 * colored by port, weight, type or move. Reefers, dangerous goods and oversize cargo carry marks.
 * Stacks over the weight limit are listed beside it, with their weight.
 */
export function BayPlan({
  label,
  bay,
  deck,
  hold,
  containers,
  ports: known = [],
  colorBy: controlled,
  defaultColorBy = "port",
  onColorByChange,
  colorChoice = true,
  stackLimits = {},
  onSelect,
  className,
}: BayPlanProps): ReactElement {
  const words = useWords("bayPlan", bayPlanWords);
  const common = useWords("shipping", shippingWords);
  const kinds = useWords("containerKinds", containerKindWords);
  const kindName = (iso: string | undefined) => kinds[KIND_WORDS[containerKind(iso)]];
  const [own, setOwn] = useState(defaultColorBy);
  const colorBy = controlled ?? own;
  const lit = useSpot();
  const [box, measured] = useWidth<HTMLDivElement>();

  const here = containers
    .map((container) => ({ container, slot: readSlot(container.position) }))
    .filter(({ slot }) => Math.abs(slot.bay - bay) <= 1);
  const ports = [
    ...known,
    ...[...new Set(here.map(({ container }) => container.port ?? ""))]
      .filter((code) => code && !known.some((port) => port.code === code))
      .map((code): Port => ({ code })),
  ];
  const portName = (code: string | undefined) =>
    ports.find((port) => port.code === code)?.name ?? code ?? words.noPort;
  const portColor = (code: string | undefined) =>
    paintAt(ports.findIndex((port) => port.code === code));

  // Every slot the bay has, in columns half a slot wide so that odd and even tiers both center.
  const size = (section: BaySection | undefined) =>
    !section
      ? []
      : typeof section.rows === "number"
        ? Array.from({ length: section.tiers ?? 1 }, () => section.rows as number)
        : section.rows;
  const deckRows = size(deck);
  const holdRows = size(hold);
  const most = Math.max(1, ...deckRows, ...holdRows);
  const deckTiers = tierNumbers(deckRows.length, deck?.firstTier ?? 82);
  const holdTiers = tierNumbers(holdRows.length, hold?.firstTier ?? 2);

  const stacks = new Map<string, Stack>();
  for (const { container, slot } of here) {
    // The tiers of the hold count from 2, those on deck from 82.
    const onDeck = deckTiers.includes(slot.tier);
    if (!onDeck && !holdTiers.includes(slot.tier)) continue;
    const key = `${onDeck}${slot.row}`;
    const stack = stacks.get(key) ?? { key, row: slot.row, deck: onDeck, weight: 0 };
    stack.weight += container.weight ?? 0;
    stacks.set(key, stack);
  }
  const limitOf = (on: boolean) => (on ? stackLimits.deck : stackLimits.hold);
  const over = [...stacks.values()]
    .filter((stack) => stack.weight > (limitOf(stack.deck) ?? Number.POSITIVE_INFINITY))
    .sort((a, b) => b.weight - a.weight);

  const total = measured || 640;
  const beside = over.length > 0 && total >= 680;
  const width = beside ? total - 256 : total;
  const cell = Math.max(13, Math.min(42, Math.floor((width - 56) / (most + 0.8))));
  const tall = Math.round(cell * 0.86);
  const middle = width / 2;
  const named = cell >= 18;
  const head = 26;
  const gap = 12;
  const deckTop = head;
  const hatchTop = deckTop + deckRows.length * tall + 3;
  const holdTop = hatchTop + gap;
  const holdFoot = holdTop + holdRows.length * tall;
  const height = holdRows.length > 0 ? holdFoot + 14 + head : hatchTop + gap;

  const halves = bay % 2 === 0;
  const find = (row: string, tier: number) =>
    here.filter(({ slot }) => slot.row === row && slot.tier === tier);
  const places: Place[] = [];
  const lay = (rows: readonly number[], tiers: readonly number[], top: number, isDeck: boolean) => {
    rows.forEach((count, t) => {
      const tier = tiers[t] as number;
      const y = top + (rows.length - 1 - t) * tall;
      rowNames(count).forEach((row, r) => {
        const x = middle + (r - count / 2) * cell;
        const at = find(row, tier);
        const whole = at.find(({ slot }) => !halves || slot.bay === bay);
        const slot = { bay, row, tier };
        const id = `${row}-${tier}`;
        if (whole || at.length === 0)
          places.push({
            id,
            slot: whole?.slot ?? slot,
            deck: isDeck,
            half: null,
            x,
            y,
            container: whole?.container ?? null,
          });
        else
          for (const half of [0, 1] as const) {
            const own = at.find((each) => each.slot.bay === bay - 1 + half * 2);
            places.push({
              id: `${id}-${half}`,
              slot: { ...slot, bay: bay - 1 + half * 2 },
              deck: isDeck,
              half,
              x: x + (half * cell) / 2,
              y,
              container: own?.container ?? null,
            });
          }
      });
    });
  };
  lay(deckRows, deckTiers, deckTop, true);
  lay(holdRows, holdTiers, holdTop, false);

  const stowed = places.filter((place) => place.container !== null);
  const share = (place: Place) => (place.half === null ? 1 : 0.5);
  const room = places.reduce((sum, place) => sum + share(place), 0);
  const used = stowed.reduce((sum, place) => sum + share(place), 0);

  const { model, scope, settings } = useDrawn((s) => {
    const by = ports
      .map((port) => ({
        name: port.name ?? port.code,
        count: here.filter(({ container }) => container.port === port.code).length,
      }))
      .sort((a, b) => b.count - a.count);
    const top = by[0];
    const heavy = over[0];
    return drawnModel(
      {
        label,
        xLabel: words.slot,
        series: [
          { key: "port", name: words.port, text: true, write: (at) => ports[at]?.name ?? "" },
          {
            key: "weight",
            name: words.weight,
            write: (value) => tonnes(value, s.locale, 1, common),
          },
          {
            key: "kind",
            name: words.type,
            text: true,
            write: (at) => {
              const kind = CONTAINER_KINDS[at];
              return kind ? kinds[KIND_WORDS[kind]] : "";
            },
          },
        ],
        rows: here.map(({ container, slot }) => {
          const at = ports.findIndex((port) => port.code === container.port);
          return {
            id: container.position,
            label: `${writeSlot(slot)}${container.number ? `, ${container.number}` : ""}`,
            values: {
              port: at < 0 ? null : at,
              weight: container.weight ?? null,
              kind: container.iso ? CONTAINER_KINDS.indexOf(containerKind(container.iso)) : null,
            },
          };
        }),
        takeaway: [
          words.full(
            writers({}, s).share(used / Math.max(1, room)),
            here.length,
            writeCount(here.length, s.locale),
          ),
          top && top.count > 0 && words.largestGroup(top.name, String(top.count)),
          heavy &&
            (over.length > 1
              ? words.stacksTooHeavy(over.length)
              : (heavy.deck ? words.deckRowTooHeavy : words.holdRowTooHeavy)(heavy.row)),
        ]
          .filter(Boolean)
          .join(" "),
      },
      s,
    );
  });

  const weights = here.flatMap(({ container }) => container.weight ?? []);
  const scale = stepScale(weights);
  const { tick } = readValues(scale.edges, {}, settings);
  const kindColor = (container: StowedContainer) =>
    paintAt(CONTAINER_KINDS.indexOf(containerKind(container.iso)));
  const groupOf = (container: StowedContainer): string =>
    colorBy === "port"
      ? (container.port ?? "")
      : colorBy === "type"
        ? containerKind(container.iso)
        : colorBy === "move"
          ? (container.move ?? "stay")
          : "";
  const reefer = (container: StowedContainer) => containerKind(container.iso) === "Reefer";
  const isLit = ({ container, deck: on, slot }: Place) => {
    if (!lit.spot) return true;
    if (over.some((stack) => stack.key === lit.spot)) return `${on}${slot.row}` === lit.spot;
    if (!container) return false;
    if (lit.spot === "reefer") return reefer(container);
    if (lit.spot === "dangerous") return Boolean(container.dangerous);
    if (lit.spot === "oversize") return Boolean(container.oversize);
    return groupOf(container) === lit.spot;
  };
  const paintOf = (container: StowedContainer) =>
    colorBy === "port"
      ? portColor(container.port)
      : colorBy === "type"
        ? kindColor(container)
        : MOVES[container.move ?? "stay"];
  const wordsOf = (container: StowedContainer) =>
    colorBy === "port"
      ? shortPort(container.port ?? "")
      : colorBy === "weight"
        ? container.weight === undefined
          ? ""
          : String(Math.round(container.weight))
        : colorBy === "type"
          ? (container.iso ?? "")
          : container.move && container.move !== "stay"
            ? words[`${container.move}Letter`]
            : "";

  const count = (test: (container: StowedContainer) => boolean) =>
    here.filter(({ container }) => test(container)).length;
  const groups =
    colorBy === "port"
      ? ports.map((port) => ({
          key: port.code,
          name: port.name ?? port.code,
          color: portColor(port.code),
        }))
      : colorBy === "type"
        ? CONTAINER_KINDS.map((kind, i) => ({
            key: kind,
            name: kinds[KIND_WORDS[kind]],
            color: paintAt(i),
          }))
        : colorBy === "move"
          ? (Object.keys(MOVES) as StowMove[]).map((move) => ({
              key: move,
              name: words[move],
              color: MOVES[move],
            }))
          : [];
  const marks = [
    {
      key: "reefer",
      name: words.reefer,
      mark: <Icon icon={Snowflake} size={12} weight="bold" />,
      value: count(reefer),
    },
    {
      key: "dangerous",
      name: words.dangerous,
      mark: <Icon icon={Diamond} size={12} weight="fill" className="text-drawing-bad" />,
      value: count((container) => Boolean(container.dangerous)),
    },
    {
      key: "oversize",
      name: words.oversize,
      mark: <Icon icon={ArrowsOut} size={12} weight="bold" />,
      value: count((container) => Boolean(container.oversize)),
    },
  ].filter((each) => each.value > 0);

  const weigh = (value: number) => tonnes(value, settings.locale, 1, common);
  const tell = (place: Place): DrawnMark => {
    const { container, slot } = place;
    const stack = stacks.get(`${place.deck}${slot.row}`);
    const limit = limitOf(place.deck);
    const where = words.place(
      String(slot.bay).padStart(2, "0"),
      slot.row,
      String(slot.tier).padStart(2, "0"),
    );
    const pile =
      stack && stack.weight > 0
        ? limit
          ? words.stackOf(weigh(stack.weight), weigh(limit))
          : words.stack(weigh(stack.weight))
        : undefined;
    if (!container)
      return {
        id: place.id,
        title: where,
        rows: [{ key: "open", name: words.slot, value: words.open }],
        footer: pile,
      };
    const length = containerLength(container.iso, settings);
    return {
      id: place.id,
      title: container.number ? words.containerAt(container.number, writeSlot(slot)) : where,
      rows: [
        ...(container.port
          ? [{ key: "port", name: words.port, value: portName(container.port) }]
          : []),
        ...(container.weight === undefined
          ? []
          : [{ key: "weight", name: words.weight, value: weigh(container.weight) }]),
        ...(container.iso
          ? [
              {
                key: "type",
                name: words.type,
                value: [length, kindName(container.iso)].filter(Boolean).join(" "),
              },
            ]
          : []),
        ...(container.move
          ? [{ key: "move", name: words.move, value: words[container.move] }]
          : []),
        ...(container.dangerous
          ? [{ key: "dg", name: words.dangerous, value: words.dangerousClass(container.dangerous) }]
          : []),
        ...(container.oversize ? [{ key: "oog", name: words.size, value: words.oversize }] : []),
      ],
      footer: pile,
    };
  };

  /** Row numbers with a small bar for the weight of each stack, over the deck or under the hold. */
  const rowLine = (rows: readonly number[], on: boolean, top: number) => {
    const widest = Math.max(0, ...rows);
    const limit = limitOf(on);
    return rowNames(widest).map((row, r) => {
      const weight = stacks.get(`${on}${row}`)?.weight ?? 0;
      const heavy = limit !== undefined && weight > limit;
      return (
        <span
          key={`${on}${row}`}
          style={{ left: middle + (r - widest / 2) * cell, top, width: cell }}
          className={cn(
            "absolute flex h-5 flex-col items-center gap-0.5 px-0.5",
            on ? "justify-end" : "justify-start",
          )}
        >
          {named && (
            <span
              className={cn(
                "font-condensed type-label-condensed-01 leading-none tabular-nums",
                heavy ? "font-semibold text-meter-text-danger" : "text-plot-tick",
                !on && "order-2",
              )}
            >
              {row}
            </span>
          )}
          {limit !== undefined && (
            <span className="h-1 w-full overflow-hidden rounded-full bg-meter-track">
              <span
                style={{ width: `${Math.min(100, (weight / limit) * 100)}%` }}
                className={cn("block h-full", heavy ? "bg-drawing-bad" : "bg-plot-axis")}
              />
            </span>
          )}
        </span>
      );
    });
  };
  const tierLine = (tiers: readonly number[], rows: readonly number[], top: number) =>
    tiers.map((tier, t) => {
      const reach = (Math.max(most, 1) / 2 + 0.55) * cell;
      return (
        <span
          key={tier}
          style={{
            left: middle - reach - 24,
            top: top + (rows.length - 1 - t) * tall,
            width: 22,
            height: tall,
          }}
          className="absolute flex items-center justify-end font-condensed type-label-condensed-01 text-plot-tick tabular-nums"
        >
          {tall >= 14 || t % 2 === 0 ? String(tier).padStart(2, "0") : ""}
        </span>
      );
    });

  return (
    <Drawing
      name={common.bay(String(bay).padStart(2, "0"))}
      model={model}
      scope={scope}
      className={className}
      marks={places.map(tell)}
      onSelect={
        onSelect &&
        ((id) => {
          const container = places.find((place) => place.id === id)?.container;
          if (container) onSelect(container);
        })
      }
      header={
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          {colorBy === "weight" ? (
            <StepKey scale={scale} tick={tick} caption={words.tonnes} />
          ) : (
            <SpotKey
              label={
                colorBy === "port" ? common.ports : colorBy === "type" ? words.types : words.moves
              }
              state={lit}
              items={groups
                .map((group) => ({
                  key: group.key,
                  name: group.name,
                  color: group.color,
                  value: count((container) => groupOf(container) === group.key),
                }))
                .filter((group) => group.value > 0)}
            />
          )}
          {colorChoice && (
            <SegmentedControl
              size="sm"
              aria-label={words.colorBy}
              options={CHOICES.map((choice) => ({ value: choice, label: words[choice] }))}
              value={colorBy}
              onValueChange={(next) => {
                lit.press(null);
                setOwn(next as BayColor);
                onColorByChange?.(next as BayColor);
              }}
            />
          )}
        </div>
      }
      footer={marks.length > 0 && <SpotKey label={words.marks} state={lit} items={marks} />}
    >
      {(active) => (
        <div ref={box} className={cn("flex gap-x-8 gap-y-4", !beside && "flex-col")}>
          <div aria-hidden="true" className="relative shrink-0" style={{ height, width }}>
            {holdRows.length > 0 && (
              <Hull
                width={width}
                height={height}
                cell={cell}
                tall={tall}
                top={hatchTop + gap / 2}
                holdTop={holdTop}
                rows={[...holdRows].reverse()}
                most={most}
              />
            )}
            {deckRows.length > 0 && rowLine(deckRows, true, 0)}
            {tierLine(deckTiers, deckRows, deckTop)}
            {tierLine(holdTiers, holdRows, holdTop)}
            {/* The hatch covers: what lies under them waits until they are lifted. */}
            <span
              style={{
                left: middle - (most / 2 + 0.2) * cell,
                top: hatchTop + 3,
                width: (most + 0.4) * cell,
              }}
              className="absolute h-1 rounded-full bg-shipping-hatch"
            />
            {places.map((place) => {
              const { container } = place;
              const wide = place.half === null ? cell : cell / 2;
              const on = active === place.id;
              const shown = isLit(place);
              const text = container ? wordsOf(container) : "";
              const roomy = wide >= 26;
              const mark = container?.dangerous
                ? "dangerous"
                : container && reefer(container)
                  ? "reefer"
                  : container?.oversize
                    ? "oversize"
                    : null;
              const steps = colorBy === "weight" && container?.weight !== undefined;
              const paint = container ? paintOf(container) : "";
              return (
                <span
                  key={place.id}
                  data-mark={place.id}
                  style={{ left: place.x, top: place.y, width: wide, height: tall }}
                  className="absolute flex p-px"
                >
                  <span
                    style={
                      !container
                        ? undefined
                        : steps
                          ? {
                              backgroundColor: stepFill(scale, container.weight as number),
                              color: stepText(scale, container.weight as number),
                            }
                          : {
                              backgroundColor: `color-mix(in oklab, ${paint} calc(var(--vera-shipping-container) + ${on ? 12 : 0}%), var(--vera-plot-surface))`,
                            }
                    }
                    className={cn(
                      "relative flex min-w-0 flex-1 items-center justify-center overflow-hidden rounded-drawing",
                      "font-condensed text-[11px] leading-none font-semibold text-plot-series-text tabular-nums",
                      "transition-[opacity,background-color] duration-fast-02 reduced-motion:transition-none",
                      !container && "border border-shipping-slot-line bg-shipping-slot",
                      !shown && (container ? "opacity-20" : "opacity-60"),
                      on && "z-1 outline-2 outline-drawing-active",
                    )}
                  >
                    {roomy && text && (
                      <span className={cn(mark && tall >= 24 && "pt-2.5")}>{text}</span>
                    )}
                    {mark && (!roomy || tall >= 24 || !text) && (
                      <span
                        className={cn(
                          roomy && text ? "absolute end-0.5 top-0.5" : "flex",
                          mark === "dangerous" && "text-drawing-bad",
                          // Red has too little contrast on the blue of the weights.
                          mark === "dangerous" && steps && "rounded-[2px] bg-(--vera-plot-surface)",
                        )}
                      >
                        <Icon
                          icon={
                            mark === "dangerous"
                              ? Diamond
                              : mark === "reefer"
                                ? Snowflake
                                : ArrowsOut
                          }
                          size={Math.max(8, Math.min(12, wide - 6))}
                          weight={mark === "dangerous" ? "fill" : "bold"}
                        />
                      </span>
                    )}
                  </span>
                </span>
              );
            })}
            {holdRows.length > 0 && rowLine(holdRows, false, holdFoot + 16)}
          </div>
          {over.length > 0 && (
            <section aria-label={words.needsLook} className="min-w-0 flex-1 text-plot-series-text">
              {/* Not a heading: the plan can't know at which level of the page it stands. */}
              <p aria-hidden="true" className="m-0 pb-1.5 type-body-compact-01 font-semibold">
                {words.needsLook}
              </p>
              <ul className="m-0 list-none p-0">
                {over.map((stack) => (
                  <li key={stack.key} className="border-t border-plot-grid">
                    <button
                      type="button"
                      aria-pressed={lit.pressed === stack.key}
                      onClick={() => lit.press(lit.pressed === stack.key ? null : stack.key)}
                      onPointerEnter={(event) =>
                        event.pointerType !== "touch" && lit.setOver(stack.key)
                      }
                      onPointerLeave={() => lit.setOver(null)}
                      className={cn(
                        "flex w-full cursor-pointer items-baseline justify-between gap-3 bg-transparent px-1.5 py-2 text-start type-body-compact-01 outline-none transition-colors duration-fast-02",
                        "hover:bg-plot-key-background-hover focus-visible:outline-2 focus-visible:outline-focus",
                        lit.pressed === stack.key && "bg-layer-01-selected text-text-selected",
                      )}
                    >
                      <span>{(stack.deck ? words.stackOnDeck : words.stackInHold)(stack.row)}</span>
                      <span className="font-semibold whitespace-nowrap text-meter-text-danger tabular-nums">
                        {common.of(
                          stack.weight.toLocaleString(resolveLocale(settings.locale), {
                            maximumFractionDigits: 1,
                          }),
                          weigh(limitOf(stack.deck) as number),
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="m-0 border-t border-plot-grid pt-2 type-helper-01 text-plot-note">
                {words.pressToSee}
              </p>
            </section>
          )}
        </div>
      )}
    </Drawing>
  );
}

/** The steel around the hold: straight at the sides, turning in at the bilge as the rows do. */
function Hull({
  width,
  height,
  cell,
  tall,
  top,
  holdTop,
  rows,
  most,
}: {
  width: number;
  height: number;
  cell: number;
  tall: number;
  top: number;
  holdTop: number;
  /** From the top tier down. */
  rows: readonly number[];
  most: number;
}): ReactElement {
  const middle = width / 2;
  const wall = cell * 0.42;
  const foot = holdTop + rows.length * tall + 9;
  const side: [number, number][] = [[(most / 2) * cell + wall, top]];
  rows.forEach((count, t) => {
    // It never widens on the way down.
    const last = side.at(-1)?.[0] ?? 0;
    const reach = Math.min(last, (Math.max(count, rows[t + 1] ?? 0) / 2) * cell + wall);
    const base = t === rows.length - 1 ? foot : holdTop + (t + 1) * tall;
    if (reach < last) side.push([reach, holdTop + t * tall]);
    side.push([reach, base]);
  });
  const right = side.map(([x, y]) => [middle + x, y] as const);
  const left = side.map(([x, y]) => [middle - x, y] as const).reverse();
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      aria-hidden="true"
      className="absolute inset-0"
    >
      <path
        d={rounded([...right, ...left], cell * 0.5)}
        className="fill-shipping-hull stroke-shipping-hull-line"
        strokeWidth={1.5}
      />
    </svg>
  );
}

/** A closed line through the corners, each one rounded as far as its sides allow. */
function rounded(corners: readonly (readonly [number, number])[], radius: number): string {
  const n = corners.length;
  let d = "";
  corners.forEach((here, i) => {
    const from = corners[(i - 1 + n) % n] as readonly [number, number];
    const to = corners[(i + 1) % n] as readonly [number, number];
    // The two at the top are the deck edge, and stay sharp.
    const r = i === 0 || i === n - 1 ? 2 : radius;
    const step = (other: readonly [number, number]) => {
      const long = Math.hypot(other[0] - here[0], other[1] - here[1]) || 1;
      const part = Math.min(r, long / 2) / long;
      return [here[0] + (other[0] - here[0]) * part, here[1] + (other[1] - here[1]) * part];
    };
    const a = step(from);
    const b = step(to);
    d += `${i === 0 ? "M" : "L"}${a[0]} ${a[1]}Q${here[0]} ${here[1]} ${b[0]} ${b[1]}`;
  });
  return `${d}Z`;
}
