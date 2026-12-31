import { cn } from "@vera-ui/react";
import {
  Drawing,
  type DrawnChartProps,
  drawnModel,
  drawnMotion,
  resolveLocale,
  useDrawn,
  useWidth,
  writers,
} from "@vera-ui/react/chart-kit";
import { type DateValue, makeClock, toDay, useWords, writeCount } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import { momentOf } from "../lib/calls";
import { CallChip } from "../lib/track";
import { shippingWords, spaceBySailingWords } from "../words";

/** A part of the space that is sold on its own. */
export interface SpaceShare {
  /** In Title Case: "Contract", "Spot", "Feeder". */
  name: string;
  /** What is sold, in TEU. */
  sold: number;
  /** What this share may sell, in TEU. */
  room: number;
}

export interface SailingSpace {
  id: string;
  /** The vessel and the voyage: "Vera Horizon, 612W". */
  name: string;
  /** When she leaves. */
  leaves?: DateValue;
  /** Where she leaves, "America/New_York": the day is read on that clock. @default the app's */
  timeZone?: string;
  shares: readonly SpaceShare[];
}

export interface SpaceBySailingProps extends Omit<DrawnChartProps, "format"> {
  /** The next sailing first. */
  sailings: readonly SailingSpace[];
  onSelect?: (sailing: SailingSpace, share: SpaceShare) => void;
}

/**
 * What is still free on the next sailings, for each share that is sold on its own: contracts, the
 * spot market, feeders. Says what is sold out, and what was sold over its share.
 */
export function SpaceBySailing({
  label,
  sailings,
  onSelect,
  className,
}: SpaceBySailingProps): ReactElement {
  const words = useWords("spaceBySailing", spaceBySailingWords);
  const common = useWords("shipping", shippingWords);
  const [box, measured] = useWidth<HTMLDivElement>();
  const narrow = (measured || 800) < 600;
  const read = sailings.flatMap((sailing) =>
    sailing.shares.map((share, i) => ({
      id: `${sailing.id}-${i}`,
      sailing,
      share,
      free: share.room - share.sold,
    })),
  );
  const { model, scope, settings } = useDrawn((s) => {
    const { full } = writers({}, s);
    const over = read.filter((each) => each.free < 0);
    const out = read.filter((each) => each.free === 0);
    const most = [...read].sort((a, b) => b.free - a.free)[0];
    const [worst] = over;
    const [gone] = out;
    return drawnModel(
      {
        label,
        xLabel: words.sailing,
        series: [
          { key: "sold", name: words.sold },
          { key: "room", name: words.room, color: "other" },
        ],
        rows: read.map(({ id, sailing, share }) => ({
          id,
          label: `${sailing.name}, ${share.name}`,
          values: { sold: share.sold, room: share.room },
        })),
        takeaway:
          [
            worst &&
              (over.length === 1
                ? words.isOver(worst.share.name, worst.sailing.name, full(-worst.free))
                : words.manyOver(over.length, writeCount(over.length, s.locale))),
            gone &&
              (out.length === 1
                ? words.isSoldOut(gone.share.name, gone.sailing.name)
                : words.manySoldOut(out.length, writeCount(out.length, s.locale))),
            !worst &&
              !gone &&
              most &&
              words.mostRoom(most.share.name, most.sailing.name, full(most.free)),
          ]
            .filter(Boolean)
            .join(" ") || null,
      },
      s,
    );
  });
  const { full } = writers({}, settings);
  const told = (free: number) =>
    free < 0 ? words.over(full(-free)) : free === 0 ? words.soldOut : words.free(full(free));

  return (
    <Drawing
      name={words.name}
      model={model}
      scope={scope}
      className={className}
      onSelect={
        onSelect &&
        ((id) => {
          const found = read.find((each) => each.id === id);
          if (found) onSelect(found.sailing, found.share);
        })
      }
      marks={read.map(({ id, sailing, share, free }) => ({
        id,
        title: `${sailing.name}, ${share.name}`,
        rows: [
          {
            key: "sold",
            name: words.sold,
            value: common.of(full(share.sold), full(share.room)),
          },
        ],
        footer: told(free),
      }))}
    >
      {(active) => (
        <div
          ref={box}
          aria-hidden="true"
          className={cn(
            "grid gap-x-4 type-body-compact-01 text-plot-series-text",
            narrow
              ? "grid-cols-[minmax(0,1fr)_auto_auto]"
              : "grid-cols-[fit-content(30%)_auto_minmax(0,1fr)_auto_auto]",
          )}
        >
          {sailings.map((sailing) => {
            const zone = sailing.timeZone ?? settings.timeZone;
            return (
              <div
                key={sailing.id}
                className="col-span-full grid grid-cols-subgrid border-t border-plot-grid py-2.5 first:border-t-0 first:pt-0"
              >
                <span
                  style={narrow ? undefined : { gridRow: `1 / span ${sailing.shares.length}` }}
                  className={cn("flex flex-col py-1.5", narrow && "col-span-full")}
                >
                  <span className="font-semibold">{sailing.name}</span>
                  {sailing.leaves !== undefined && (
                    <span className="type-label-01 text-plot-note">
                      {words.leaves(
                        makeClock(resolveLocale(settings.locale), zone).shortDay(
                          toDay(momentOf(sailing.leaves), zone),
                        ),
                      )}
                    </span>
                  )}
                </span>
                {read
                  .filter((each) => each.sailing === sailing)
                  .map(({ id, share, free }) => {
                    const meter = (
                      <span
                        className={cn("flex h-lh items-center", narrow && "col-span-full h-3")}
                      >
                        <span className="h-2 w-full overflow-hidden rounded-drawing bg-meter-track">
                          <span
                            style={{
                              width: `${Math.min(1, share.sold / (share.room || 1)) * 100}%`,
                              ...drawnMotion,
                            }}
                            className={cn(
                              "block h-full transition-[width] reduced-motion:transition-none",
                              free < 0 ? "bg-meter-fill-danger" : "bg-chart-categorical-01",
                            )}
                          />
                        </span>
                      </span>
                    );
                    return (
                      <div
                        key={id}
                        data-mark={id}
                        className={cn(
                          "grid grid-cols-subgrid items-start rounded-drawing py-1.5 transition-colors duration-fast-02",
                          narrow ? "col-span-full" : "col-span-4 col-start-2",
                          active === id && "bg-plot-band",
                        )}
                      >
                        <span>{share.name}</span>
                        {!narrow && meter}
                        <span className="text-end whitespace-nowrap tabular-nums">
                          {common.of(full(share.sold), full(share.room))}
                        </span>
                        <span className="flex h-lh items-center whitespace-nowrap tabular-nums">
                          {free < 0 ? (
                            <CallChip tone="bad">{told(free)}</CallChip>
                          ) : (
                            <span className={free === 0 ? "font-semibold" : "text-plot-note"}>
                              {told(free)}
                            </span>
                          )}
                        </span>
                        {narrow && meter}
                      </div>
                    );
                  })}
              </div>
            );
          })}
        </div>
      )}
    </Drawing>
  );
}
