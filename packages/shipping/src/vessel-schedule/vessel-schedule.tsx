import { Globe } from "@phosphor-icons/react";
import { EmptyState, Icon, SegmentedControl } from "@vera-ui/react";
import {
  cn,
  type DateValue,
  readDate,
  useClock,
  useNow,
  useWidth,
  useWords,
} from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useMemo, useRef, useState } from "react";
import { CallChip } from "../lib/track";
import { shippingWords, vesselScheduleWords } from "../words";
import { CallDetails, type PortClock, portClock } from "./call-details";
import { SailingList } from "./sailing-list";
import {
  type PlacedCall,
  type ReadSailing,
  readSailing,
  type Sailing,
  type SailingCall,
  type ServiceStop,
} from "./sailings";
import { callKey, ScheduleTable } from "./schedule-table";
import { ScheduleTime } from "./schedule-time";

export type VesselScheduleView = "ports" | "time";

export interface VesselScheduleProps {
  /** The name of the service, in Title Case: "Asia Europe 2". */
  label: string;
  /** The ports of the service, in the order they are served. */
  stops: readonly ServiceStop[];
  /** One vessel on one voyage each, the first to sail on top. */
  sailings: readonly Sailing[];
  /** Ports across, or every vessel on one clock. */
  view?: VesselScheduleView;
  /** @default "ports" */
  defaultView?: VesselScheduleView;
  onViewChange?: (view: VesselScheduleView) => void;
  /** The clock of the time view. The port view always uses the time of each port. */
  timeZone?: string;
  /** The moment shown as now. @default the current time */
  now?: DateValue;
  /** Hours that still count as on time, early or late. @default 2 */
  onTimeWithin?: number;
  /** From how many hours a delay is serious. @default 24 */
  lateFrom?: number;
  /** Makes the names of the vessels buttons, to open the voyage. */
  onSelect?: (sailing: Sailing) => void;
  /** More in the details of a call, such as a button to ask for a berth. */
  renderDetails?: (sailing: Sailing, call: SailingCall) => ReactNode;
  /** Beside the views, such as a filter. */
  toolbar?: ReactNode;
  className?: string;
}

/**
 * All vessels of a service and all their ports. It says what is planned, what is expected and
 * what happened, and shows left-out ports, extra ones, canceled sailings, and vessels that join
 * or leave. Press a call for its times. On a phone it goes vessel by vessel.
 */
export function VesselSchedule({
  label,
  stops,
  sailings,
  view: givenView,
  defaultView = "ports",
  onViewChange,
  timeZone,
  now: givenNow,
  onTimeWithin = 2,
  lateFrom = 24,
  onSelect,
  renderDetails,
  toolbar,
  className,
}: VesselScheduleProps): ReactElement {
  const words = useWords("vesselSchedule", vesselScheduleWords);
  const common = useWords("shipping", shippingWords);
  const clock = useClock(timeZone);
  const ticking = useNow();
  const now = givenNow === undefined ? ticking : readDate(givenNow).getTime();
  const [frame, width] = useWidth<HTMLElement>();
  const phone = width > 0 && width < 560;
  const [ownView, setOwnView] = useState(defaultView);
  const view = givenView ?? ownView;
  const [open, setOpen] = useState<{ row: ReadSailing; placed: PlacedCall } | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const lastKey = useRef<string | null>(null);

  const rows = useMemo(
    () => sailings.map((each) => readSailing(each, stops, now, { onTimeWithin, lateFrom }, common)),
    [sailings, stops, now, onTimeWithin, lateFrom, common],
  );
  const clockOf = useMemo(() => {
    const made = new Map<string | undefined, PortClock>();
    return (zone = clock.timeZone) => {
      const found = made.get(zone) ?? portClock(clock.locale, zone);
      made.set(zone, found);
      return found;
    };
  }, [clock]);

  const count = (test: (row: ReadSailing) => boolean) => rows.filter(test).length;
  const late = count((row) => row.status.tone === "warn" || row.status.tone === "bad");
  const off = count((row) => Boolean(row.sailing.canceled));
  const summary = [
    words.onTime(rows.length - late - off),
    late > 0 && words.late(late),
    off > 0 && words.canceled(off),
  ]
    .filter(Boolean)
    .join(", ");

  const name = (row: ReadSailing) => (
    <span className="flex flex-col items-start gap-0.5">
      {onSelect ? (
        <button
          type="button"
          onClick={() => onSelect(row.sailing)}
          className="cursor-pointer rounded-[2px] bg-transparent p-0 text-start type-body-compact-01 font-semibold text-schedule-title underline-offset-2 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-1"
        >
          {row.sailing.vessel}
        </button>
      ) : (
        <span className="type-body-compact-01 font-semibold text-schedule-title">
          {row.sailing.vessel}
        </span>
      )}
      <span className="flex flex-wrap items-center gap-x-2">
        {row.sailing.voyage && (
          <span className="type-label-01 text-schedule-text">{row.sailing.voyage}</span>
        )}
        <CallChip tone={row.status.tone}>{row.status.words}</CallChip>
      </span>
    </span>
  );

  const shared = {
    label,
    rows,
    now,
    clockOf,
    name,
    opened: open && callKey(open.row, open.placed),
    onOpen: (row: ReadSailing, placed: PlacedCall) => {
      lastKey.current = callKey(row, placed);
      setOpen({ row, placed });
    },
  };
  return (
    <section aria-label={label} className={cn("min-w-0", className)} ref={frame}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pb-3">
        <h3 className="m-0 type-heading-compact-02 text-schedule-title">{label}</h3>
        <span className="type-helper-01 text-schedule-text">{summary}</span>
        <span className="flex items-center gap-1 type-helper-01 text-schedule-text">
          <Icon icon={Globe} size="sm" />
          {view === "time" && !phone ? clock.zone(now) : words.localTimes}
        </span>
        <div className="ms-auto flex flex-wrap items-center gap-2 empty:hidden">
          {toolbar}
          {!phone && (
            <SegmentedControl
              aria-label={words.view}
              options={[
                { value: "ports", label: common.ports },
                { value: "time", label: words.time },
              ]}
              value={view}
              onValueChange={(next) => {
                if (givenView === undefined) setOwnView(next as VesselScheduleView);
                onViewChange?.(next as VesselScheduleView);
              }}
            />
          )}
        </div>
      </div>
      <div ref={body}>
        {rows.length === 0 ? (
          <EmptyState size="sm" title={words.noSailings} headingLevel={4}>
            {words.noSailingsText}
          </EmptyState>
        ) : phone ? (
          <SailingList {...shared} />
        ) : (
          width > 0 &&
          (view === "ports" ? (
            <ScheduleTable {...shared} stops={stops} />
          ) : (
            <ScheduleTime {...shared} clock={clock} room={width} />
          ))
        )}
      </div>
      <CallDetails
        open={open}
        anchor={() =>
          body.current?.querySelector<HTMLElement>(
            `[data-call="${CSS.escape(lastKey.current ?? "")}"]`,
          ) ?? null
        }
        onClose={() => setOpen(null)}
        locale={clock.locale}
      >
        {open && renderDetails?.(open.row.sailing, open.placed.read.call)}
      </CallDetails>
    </section>
  );
}
