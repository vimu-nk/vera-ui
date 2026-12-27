import { cn } from "@vera-ui/react";
import {
  chartColor,
  colorAt,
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
import type { Port } from "../lib/cargo";
import { SpotKey, useSpot } from "../lib/spot-key";
import { shippingWords, vesselProfileWords } from "../words";

export interface BayLoad {
  /** How much fits. */
  capacity: number;
  /** How much is there, or how much for each port, by its code. */
  loaded: number | Readonly<Record<string, number>>;
  /** How high it is drawn, in tiers. @default 8 */
  tiers?: number;
}

export interface ProfileBay {
  /** Its number. Bays count from the bow. */
  bay: number;
  /** What stands on deck. */
  deck?: BayLoad;
  /** What stands below deck. */
  hold?: BayLoad;
}

export interface VesselStructure {
  /** It stands behind this bay, counted from the bow. */
  after: number;
  /** The bridge with the crew's quarters, or the funnel over the engine. */
  kind: "bridge" | "funnel";
}

export interface VesselProfileProps extends Omit<DrawnChartProps, "format"> {
  /** From the bow to the stern. */
  bays: readonly ProfileBay[];
  /** Where the bridge and the funnel stand. */
  structures?: readonly VesselStructure[];
  /** What the amounts are. @default "TEU" */
  unit?: string;
  /** Which side of the picture the bow is on. @default "right" */
  bow?: "left" | "right";
  /** The ports in the order the vessel calls, when the loads are given for each port. */
  ports?: readonly Port[];
  /** How deep she lies, in meters, and the most she may. */
  draft?: { forward: number; aft: number; limit?: number };
  /** The bay whose plan is open. */
  selected?: number;
  /** Opens that bay, usually as a Bay Plan. */
  onSelect?: (bay: ProfileBay) => void;
}

const amount = (load: BayLoad | undefined) =>
  !load
    ? 0
    : typeof load.loaded === "number"
      ? load.loaded
      : Object.values(load.loaded).reduce((sum, each) => sum + each, 0);

/** The whole vessel from the side: how full each bay is, on deck and in the hold. */
export function VesselProfile({
  label,
  bays,
  structures = [],
  unit: givenUnit,
  bow = "right",
  ports = [],
  draft,
  selected,
  onSelect,
  className,
}: VesselProfileProps): ReactElement {
  const words = useWords("vesselProfile", vesselProfileWords);
  const common = useWords("shipping", shippingWords);
  const unit = givenUnit ?? words.unit;
  const [box, measured] = useWidth<HTMLDivElement>();
  const lit = useSpot();
  const width = measured || 900;
  const rows = bays.map((bay) => {
    const used = amount(bay.deck) + amount(bay.hold);
    const room = (bay.deck?.capacity ?? 0) + (bay.hold?.capacity ?? 0);
    return { bay, used, room, share: room ? used / room : 0 };
  });
  const used = rows.reduce((sum, row) => sum + row.used, 0);
  const room = rows.reduce((sum, row) => sum + row.room, 0);
  const split = bays.some(
    ({ deck, hold }) => typeof deck?.loaded === "object" || typeof hold?.loaded === "object",
  );
  const { model, scope, settings } = useDrawn((s) => {
    const { full, share } = writers({}, s);
    const least = rows.reduce<(typeof rows)[number] | undefined>(
      (a, b) => (!a || b.share < a.share ? b : a),
      undefined,
    );
    return drawnModel(
      {
        label,
        xLabel: words.bay,
        series: [
          { key: "deck", name: words.onDeckIn(unit) },
          { key: "hold", name: words.inHoldIn(unit) },
          { key: "share", name: words.full, write: (value) => share(value) },
        ],
        rows: rows.map((row) => ({
          id: String(row.bay.bay),
          label: common.bay(String(row.bay.bay).padStart(2, "0")),
          values: {
            deck: row.bay.deck ? amount(row.bay.deck) : null,
            hold: row.bay.hold ? amount(row.bay.hold) : null,
            share: row.share,
          },
        })),
        takeaway: `${words.isFull(share(room ? used / room : 0), full(used), full(room), unit)}${
          least
            ? ` ${words.mostRoom(String(least.bay.bay).padStart(2, "0"), share(least.share))}`
            : ""
        }`,
      },
      s,
    );
  });
  const { full, share } = writers({}, settings);

  // Everything is laid out from the bow; `x` turns it round when the bow is on the right.
  const NOSE = 1.7;
  // Enough for the hull to curve up behind the last bay, not through it.
  const TAIL = 1;
  const HOUSE = 0.85;
  const span = bays.length + structures.length * HOUSE + NOSE + TAIL;
  const step = width / span;
  let from = NOSE;
  const spots: { bay: ProfileBay; at: number }[] = [];
  const houses: { kind: VesselStructure["kind"]; at: number }[] = [];
  const build = (after: number) => {
    for (const each of structures.filter((one) => one.after === after)) {
      houses.push({ kind: each.kind, at: from });
      from += HOUSE;
    }
  };
  build(0);
  for (const bay of bays) {
    spots.push({ bay, at: from });
    from += 1;
    build(bay.bay);
  }
  const deckTiers = Math.max(1, ...bays.map((bay) => bay.deck?.tiers ?? (bay.deck ? 8 : 0)));
  const holdTiers = Math.max(1, ...bays.map((bay) => bay.hold?.tiers ?? (bay.hold ? 8 : 0)));
  const tier = Math.max(5, Math.min(12, width / 88));
  const air = 26;
  const deckLine = air + deckTiers * tier + 6;
  const holdTop = deckLine + 5;
  const keel = holdTop + holdTiers * tier + 9;
  const height = keel + 30;
  const flip = bow === "right";
  const x = (at: number) => (flip ? width - at * step : at * step);
  const left = (at: number, wide = 1) => (flip ? x(at + wide) : x(at));

  const deep = keel - deckLine;
  const limit = draft?.limit ?? Math.max(draft?.forward ?? 1, draft?.aft ?? 1) * 1.15;
  const water = (meters: number | undefined) =>
    keel - deep * (meters === undefined ? 0.5 : Math.min(0.82, (meters / limit) * 0.66));
  const fore = water(draft?.forward);
  const aft = water(draft?.aft);

  // From the stern along the deck to the bow, down the stem, over the bulb and back on the keel.
  const p = (at: number, y: number) => `${x(at).toFixed(1)} ${y.toFixed(1)}`;
  const stern = span;
  const hull = [
    `M${p(stern - 0.06, deckLine)}`,
    `L${p(NOSE - 0.15, deckLine)}`,
    `L${p(NOSE - 0.45, deckLine - tier * 1.5)}`,
    `L${p(0.06, deckLine - tier * 1.7)}`,
    `Q${p(0.75, deckLine + deep * 0.35)} ${p(0.92, deckLine + deep * 0.62)}`,
    `Q${p(0.3, deckLine + deep * 0.66)} ${p(0.36, deckLine + deep * 0.84)}`,
    `Q${p(0.45, keel)} ${p(1.3, keel)}`,
    `L${p(stern - 1.3, keel)}`,
    `Q${p(stern - 0.85, keel)} ${p(stern - 0.6, deckLine + deep * 0.72)}`,
    `L${p(stern - 0.06, deckLine + deep * 0.45)}`,
    "Z",
  ].join("");

  const every = Math.max(1, Math.ceil(20 / step));
  const paint = (code: string) => {
    const at = ports.findIndex((port) => port.code === code);
    return chartColor(at < 0 ? "other" : colorAt(at));
  };
  const parts = (load: BayLoad) =>
    typeof load.loaded === "number"
      ? [{ key: "all", value: load.loaded, color: chartColor(1) }]
      : // The first port to discharge is on top.
        [...Object.entries(load.loaded)]
          .sort(
            ([a], [b]) =>
              ports.findIndex((port) => port.code === b) -
              ports.findIndex((port) => port.code === a),
          )
          .map(([key, value]) => ({ key, value, color: paint(key) }));

  const stack = (load: BayLoad, at: number, up: boolean, on: boolean) => {
    const tall = (load.tiers ?? 8) * tier;
    return (
      <span
        style={{
          left: left(at) + 1,
          width: step - 2,
          height: tall,
          top: up ? deckLine - 3 - tall : holdTop,
        }}
        className={cn(
          "absolute flex flex-col-reverse overflow-hidden rounded-drawing bg-shipping-slot",
          "outline outline-shipping-slot-line",
          on && "outline-2 outline-drawing-active",
        )}
      >
        {parts(load).map((part) => (
          <span
            key={part.key}
            style={{
              height: `${(part.value / Math.max(1, load.capacity)) * 100}%`,
              backgroundColor: part.color,
              ...drawnMotion,
            }}
            className={cn(
              "w-full shrink-0 transition-[height,opacity] reduced-motion:transition-none",
              split && "border-t border-(--vera-plot-surface)",
              lit.spot && lit.spot !== part.key && "opacity-15",
            )}
          />
        ))}
      </span>
    );
  };

  const meters = (value: number) => common.meters(value.toFixed(1));
  return (
    <Drawing
      name={words.name}
      model={model}
      scope={scope}
      className={className}
      onSelect={
        onSelect &&
        ((id) => {
          const bay = bays.find((each) => String(each.bay) === id);
          if (bay) onSelect(bay);
        })
      }
      header={
        split && (
          <SpotKey
            label={common.ports}
            state={lit}
            items={ports.map((port) => ({
              key: port.code,
              name: port.name ?? port.code,
              color: paint(port.code),
              value: full(
                bays.reduce(
                  (sum, { deck, hold }) =>
                    sum +
                    [deck, hold].reduce(
                      (part, load) =>
                        part +
                        (typeof load?.loaded === "object" ? (load.loaded[port.code] ?? 0) : 0),
                      0,
                    ),
                  0,
                ),
              ),
            }))}
          />
        )
      }
      marks={rows.map(({ bay, used: here, room: fits, share: filled }) => ({
        id: String(bay.bay),
        title: common.bay(String(bay.bay).padStart(2, "0")),
        rows: [
          ...(bay.deck
            ? [
                {
                  key: "deck",
                  name: words.onDeck,
                  value: words.used(full(amount(bay.deck)), full(bay.deck.capacity), unit),
                },
              ]
            : []),
          ...(bay.hold
            ? [
                {
                  key: "hold",
                  name: words.inHold,
                  value: words.used(full(amount(bay.hold)), full(bay.hold.capacity), unit),
                },
              ]
            : []),
        ],
        footer: (onSelect ? words.roomLeftAndOpen : words.roomLeft)(
          share(filled),
          full(Math.max(0, fits - here)),
        ),
      }))}
    >
      {(active) => (
        <div ref={box} aria-hidden="true" className="relative" style={{ height }}>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            width={width}
            height={height}
            aria-hidden="true"
            className="absolute inset-0 overflow-hidden"
          >
            <path
              d={`M${x(0)} ${fore}L${x(span)} ${aft}V${keel + 12}H${x(0)}Z`}
              className="fill-shipping-water"
            />
            {houses.map((house) => (
              <House
                key={`${house.kind}${house.at}`}
                kind={house.kind}
                left={left(house.at, HOUSE)}
                wide={step * HOUSE}
                foot={deckLine}
                // On a phone the numbers of the bays are wider than the gap beside the bridge.
                top={house.kind === "bridge" ? (step < 24 ? air - 3 : 6) : air + tier * 0.6}
                flip={flip}
              />
            ))}
            <path
              d={hull}
              className="fill-shipping-hull stroke-shipping-hull-line"
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
            <path
              d={`M${x(0)} ${fore}L${x(span)} ${aft}`}
              className="stroke-shipping-water-line"
              strokeWidth={1.5}
              strokeDasharray="6 4"
            />
          </svg>
          {spots.map(({ bay, at }, i) => {
            const id = String(bay.bay);
            const on = active === id;
            const open = selected === bay.bay;
            return (
              <span key={id}>
                {bay.deck && stack(bay.deck, at, true, on || open)}
                {bay.hold && stack(bay.hold, at, false, on || open)}
                <span
                  data-mark={id}
                  style={{ left: left(at), width: step, top: air - 6, height: keel - air + 12 }}
                  className="absolute"
                />
                {(i % every === 0 || open) && (
                  <span
                    style={{ left: left(at) + step / 2, top: 0 }}
                    className={cn(
                      "absolute -translate-x-1/2 rounded-[2px] px-1 font-condensed type-label-condensed-01 tabular-nums",
                      open
                        ? "z-1 bg-drawing-pin-background font-semibold text-drawing-pin-text"
                        : on
                          ? "font-semibold text-plot-series-text"
                          : "text-plot-tick",
                    )}
                  >
                    {id.padStart(2, "0")}
                  </span>
                )}
              </span>
            );
          })}
          <span
            className={cn(
              "absolute inset-x-0 bottom-0 flex justify-between type-helper-01 text-plot-tick",
              flip && "flex-row-reverse",
            )}
          >
            <span>{draft ? words.bowDraft(meters(draft.forward)) : words.bow}</span>
            {draft && (
              <span className="text-plot-note">
                {draft.limit && words.draftLimit(meters(draft.limit))}
              </span>
            )}
            <span>{draft ? words.sternDraft(meters(draft.aft)) : words.stern}</span>
          </span>
        </div>
      )}
    </Drawing>
  );
}

function House({
  kind,
  left,
  wide,
  foot,
  top,
  flip,
}: {
  kind: VesselStructure["kind"];
  left: number;
  wide: number;
  foot: number;
  top: number;
  flip: boolean;
}): ReactElement {
  const line = "fill-shipping-hull stroke-shipping-hull-line";
  const inset = wide * 0.12;
  if (kind === "funnel") {
    const lean = wide * 0.16 * (flip ? -1 : 1);
    const a = left + inset;
    const b = left + wide - inset;
    return (
      <g strokeWidth={1.5} strokeLinejoin="round">
        <path d={`M${a} ${foot}V${top + 18}H${b}V${foot}Z`} className={line} />
        <path
          d={`M${a + wide * 0.12} ${top + 18}L${a + wide * 0.12 + lean} ${top}H${b - wide * 0.12 + lean}L${b - wide * 0.12} ${top + 18}Z`}
          className="fill-shipping-hatch"
        />
      </g>
    );
  }
  const floors = Math.floor((foot - top - 16) / 9);
  return (
    <g strokeWidth={1.5} strokeLinejoin="round">
      <path
        d={`M${left + inset} ${foot}V${top + 9}H${left}V${top}H${left + wide}V${top + 9}H${left + wide - inset}V${foot}Z`}
        className={line}
      />
      <rect
        x={left + 2.5}
        y={top + 2.5}
        width={Math.max(1, wide - 5)}
        height={3.5}
        rx={1}
        className="fill-shipping-water-line"
      />
      {Array.from({ length: Math.max(0, floors) }, (_, i) => (
        <line
          // biome-ignore lint/suspicious/noArrayIndexKey: floors of a fixed drawing
          key={i}
          x1={left + inset + 3}
          x2={left + wide - inset - 3}
          y1={top + 17 + i * 9}
          y2={top + 17 + i * 9}
          strokeWidth={2}
          strokeDasharray="2 2"
          className="stroke-shipping-hull-line opacity-60"
        />
      ))}
    </g>
  );
}
