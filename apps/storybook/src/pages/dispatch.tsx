import { Printer } from "@phosphor-icons/react";
import {
  type CapacitySpan,
  type DraftChange,
  DraftPlanBar,
  findTimes,
  judgePlace,
  Page,
  PageHeader,
  ResourceSchedule,
  type ScheduleItem,
  type SchedulePlace,
  type ScheduleResource,
  ToastProvider,
  type UnplannedItem,
  UnplannedList,
  useDraftPlan,
  useToast,
  type WorkingWeek,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { at, day, TODAY, wait, ZONE } from "../planning/data";

const drivers: Record<string, string> = {
  "van-1": "Roger Bennett",
  "van-2": "Isabel Shaw",
  "van-3": "Kevin Mason",
  "truck-1": "Theresa Johnson",
  "truck-2": "Alice Whitman",
};
const vehicles: ScheduleResource[] = [
  { id: "van-1", name: "Van 1", description: drivers["van-1"], group: "Vans" },
  { id: "van-2", name: "Van 2", description: drivers["van-2"], group: "Vans" },
  { id: "van-3", name: "Van 3", description: drivers["van-3"], group: "Vans" },
  { id: "truck-1", name: "Truck 1", description: drivers["truck-1"], group: "Trucks" },
  { id: "truck-2", name: "Truck 2", description: drivers["truck-2"], group: "Trucks" },
];
const shift = [{ from: "07:00", to: "18:00" }];
const hours: WorkingWeek = {
  days: { 0: shift, 1: shift, 2: shift, 3: shift, 4: shift, 5: shift, 6: shift },
};

const trip = (
  id: string,
  title: string,
  note: string,
  resource: string,
  from: number,
  to: number,
  more: Partial<ScheduleItem> = {},
): ScheduleItem => ({
  id,
  title,
  note,
  resource,
  start: at(TODAY, from),
  end: at(TODAY, to),
  ...more,
});
const live: ScheduleItem[] = [
  trip("d1", "Office Furniture", "Jersey City", "van-1", 8, 10, {
    state: "actual",
    travel: { before: 30, after: 20 },
  }),
  trip("d2", "Laptop Delivery", "Tribeca", "van-1", 11, 12, { travel: { before: 20 } }),
  trip("d3", "School Meals", "Astoria", "van-2", 7.5, 9.5, { state: "actual", color: "teal" }),
  trip("d4", "School Meals", "Harlem", "van-2", 10.5, 12.5, {
    color: "teal",
    travel: { before: 25 },
  }),
  trip("d5", "Archive Boxes", "Richmond", "van-3", 9, 11.5, { travel: { before: 30, after: 30 } }),
  trip("d6", "Stage and Chairs", "Exam Hall B", "truck-1", 8, 12, {
    color: "purple",
    locked: true,
  }),
  trip("d7", "Cold Goods", "Bay Ridge", "truck-2", 7.5, 11, {
    state: "actual",
    color: "teal",
    travel: { after: 40 },
  }),
  trip("d8", "Machine Parts", "Reading", "truck-2", 13, 16, {
    color: "purple",
    travel: { before: 40 },
  }),
];
const open: UnplannedItem[] = [
  { id: "u1", title: "Medical Supplies", note: "Camden", minutes: 60, color: "teal", due: TODAY },
  { id: "u2", title: "Desk Return", note: "Bushwick", minutes: 45, due: day(1) },
  {
    id: "u3",
    title: "Printing Paper",
    note: "Long Island City, 40 boxes",
    minutes: 90,
    due: day(2),
  },
  { id: "u4", title: "Laundry Pickup", note: "Riverdale", minutes: 120, color: "teal" },
];

const clock = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: ZONE,
});
const when = ({ start, end, resource }: SchedulePlace) =>
  `${vehicles.find((each) => each.id === resource)?.name}, ${clock.format(new Date(start))} to ${clock.format(new Date(end))}`;

/** Hours that vehicles are busy in one part of the day, against the hours they have. */
const busy = (items: readonly ScheduleItem[]): CapacitySpan[] =>
  [7, 9, 11, 13, 15].map((hour) => {
    const from = at(TODAY, hour).getTime();
    const to = at(TODAY, hour + 2).getTime();
    const used = items.reduce((sum, item) => {
      const start = new Date(item.start).getTime() - (item.travel?.before ?? 0) * 60_000;
      const end = new Date(item.end).getTime() + (item.travel?.after ?? 0) * 60_000;
      return sum + Math.max(0, Math.min(end, to) - Math.max(start, from)) / 3_600_000;
    }, 0);
    return {
      id: String(hour),
      label: `${hour % 12 || 12} to ${(hour + 2) % 12 || 12} ${hour + 2 < 12 ? "AM" : "PM"}`,
      used: Math.round(used * 10) / 10,
      capacity: vehicles.length * 2,
      from,
      to,
    };
  });

/** Work without a time on the left, the day on the right, and nothing is final before Publish. */
export const DispatchPage = (): ReactElement => (
  <ToastProvider>
    <Desk />
  </ToastProvider>
);

function Desk(): ReactElement {
  const toast = useToast();
  const [plannedTrips, setPlannedTrips] = useState<readonly ScheduleItem[]>(live);
  const [jobs, setJobs] = useState<readonly UnplannedItem[]>(open);
  const plan = useDraftPlan<ScheduleItem>({
    items: plannedTrips,
    onPublish: async (changes) => {
      await wait(500);
      const ids = new Set(changes.map((each) => each.id));
      setPlannedTrips((all) => [
        ...all.filter((each) => !ids.has(each.id)),
        ...changes.map((each) => each.after),
      ]);
      setJobs((all) => all.filter((each) => !ids.has(each.id)));
      toast.success("Plan Published", { description: "The drivers have the new times." });
    },
  });
  // What has a place in the draft is out of the list, and comes back when that is undone.
  const waiting = jobs.filter((job) => !plan.items.some((item) => item.id === job.id));
  const put = (id: string, place: SchedulePlace) => {
    const job = jobs.find((each) => each.id === id);
    if (!job) return;
    const { title, note, color } = job;
    plan.change([{ id, to: { id, title, note, color, ...place } }]);
  };
  const changes: DraftChange[] = plan.changes.map(({ id, before, after }) => ({
    id,
    title: `${after.title}, ${after.note}`,
    from: before && when(before),
    to: when(after),
    people: [
      ...new Set(
        [before?.resource, after.resource].flatMap((each) =>
          each && drivers[each] ? [drivers[each]] : [],
        ),
      ),
    ],
  }));

  return (
    <Page
      header={
        <PageHeader
          title="Dispatch"
          description="Drag a job onto a vehicle, or let Find a Time choose the first free place."
          actions={[{ id: "print", label: "Print Driver Sheets", icon: Printer }]}
        />
      }
    >
      <div className="flex items-start gap-4 max-lg:flex-col">
        <UnplannedList
          headingLevel={2}
          className="lg:w-72 lg:shrink-0"
          items={waiting}
          onPlan={(job, place) => put(job.id, place)}
          resources={vehicles}
          resourceLabel="Vehicle"
          timeZone={ZONE}
          suggest={(job) =>
            findTimes({
              minutes: job.minutes,
              items: plan.items,
              resources: vehicles,
              from: Date.now(),
              hours: [7, 18],
              workingHours: hours,
              timeZone: ZONE,
            })
          }
          judge={(_job, place) =>
            judgePlace({
              item: null,
              span: { from: Number(place.start), to: Number(place.end) },
              resource: place.resource,
              others: plan.items.filter((each) => each.resource === place.resource),
              whenBusy: "warn",
              hours,
              timeZone: ZONE,
            })
          }
        />
        <div className="flex min-w-0 flex-1 flex-col gap-4 max-lg:w-full">
          <ResourceSchedule
            label="Vehicle Schedule"
            resourceLabel="Vehicle"
            resources={vehicles}
            items={plan.items.map((item) => {
              const was = plan.changes.find((each) => each.id === item.id)?.before;
              return was
                ? { ...item, planned: { start: was.start, end: was.end, resource: was.resource } }
                : item;
            })}
            timeZone={ZONE}
            hours={[7, 18]}
            workingHours={hours}
            views={["day", "week"]}
            onChange={(moves) =>
              plan.change(
                moves.map(({ item, start, end, resource }) => ({
                  id: item.id,
                  to: { start, end, resource },
                })),
              )
            }
            onPlan={put}
            capacity={{ label: "Vehicle Hours", unit: "h", spans: busy(plan.items) }}
          />
          <DraftPlanBar plan={plan} changes={changes} />
        </div>
      </div>
    </Page>
  );
}
