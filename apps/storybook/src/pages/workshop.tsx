import { Plus } from "@phosphor-icons/react";
import {
  Avatar,
  type Floor,
  type FloorBooking,
  FloorPlan,
  judgePlace,
  Meter,
  Page,
  PageHeader,
  ToastProvider,
  type UnplannedItem,
  UnplannedList,
  useToast,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { at, day, TODAY, wait, ZONE } from "../planning/data";

const bay = (
  n: number,
  x: number,
  y: number,
  kind: string,
  more: { note?: string; closed?: string } = {},
) => ({
  id: `b${n}`,
  name: `Bay ${n}`,
  kind,
  x,
  y,
  width: 118,
  height: 150,
  ...more,
});
/** One hall: four bays for vans, three with a lift for trucks, and a pit for inspections. */
const hall: Floor = {
  id: "hall",
  name: "Main Hall",
  width: 960,
  height: 420,
  walls: [
    [
      [170, 418],
      [2, 418],
      [2, 2],
      [958, 2],
      [958, 418],
      [800, 418],
    ],
    [
      [290, 418],
      [680, 418],
    ],
    [
      [720, 2],
      [720, 120],
    ],
  ],
  labels: [
    { text: "In", x: 230, y: 408 },
    { text: "Out", x: 740, y: 408 },
    { text: "Parts Store", x: 840, y: 50 },
  ],
  places: [
    bay(1, 24, 24, "Van Bay"),
    bay(2, 156, 24, "Van Bay"),
    bay(3, 288, 24, "Van Bay", { note: "Wheel alignment" }),
    bay(4, 420, 24, "Van Bay"),
    bay(5, 552, 24, "Inspection Pit", { note: "Brake tester" }),
    bay(6, 288, 238, "Truck Bay", { note: "Lift for 12 t" }),
    bay(7, 420, 238, "Truck Bay", { closed: "Lift is being repaired until Monday" }),
    bay(8, 552, 238, "Truck Bay", { note: "Lift for 18 t" }),
    { id: "wash", name: "Wash", kind: "Wash Bay", x: 740, y: 140, width: 196, height: 100 },
  ],
};

const team = [
  { name: "Nathan Preston", skill: "Brakes and tires", hours: 7 },
  { name: "Kenneth Harris", skill: "Engines", hours: 8 },
  { name: "Sandra Allen", skill: "Electrics", hours: 5.5 },
  { name: "Fraser Nelson", skill: "Body and paint", hours: 3 },
];
const work = (
  id: string,
  place: string,
  from: number,
  to: number,
  title: string,
  note: string,
  name: string,
): FloorBooking => ({
  id,
  place,
  start: at(TODAY, from),
  end: at(TODAY, to),
  title,
  note,
  person: { name },
});
const today: FloorBooking[] = [
  work("w1", "b1", 8, 11, "Brake Pads", "UTT-6173", "Nathan Preston"),
  work("w2", "b3", 9, 10.5, "Wheel Alignment", "MHA-9422", "Nathan Preston"),
  work("w3", "b5", 9, 12, "Yearly Inspection", "GFH-4070", "Sandra Allen"),
  work("w4", "b6", 8, 16, "Clutch", "MME-7970", "Kenneth Harris"),
  work("w5", "b8", 13, 17, "Gearbox Check", "BAU-9321", "Kenneth Harris"),
  work("w6", "b2", 13, 14.5, "Battery", "JXV-4420", "Sandra Allen"),
  work("w7", "wash", 10, 11, "Wash", "HFR-4071", "Fraser Nelson"),
];
const waiting: UnplannedItem[] = [
  { id: "j1", title: "Tire Change", note: "VCE-9020", minutes: 60, due: TODAY },
  { id: "j2", title: "Air Conditioning", note: "LEX-9575", minutes: 120, due: TODAY },
  { id: "j3", title: "Door Lock", note: "YHV-7419", minutes: 60, due: day(1) },
  { id: "j4", title: "Paint Repair", note: "CYC-6675", minutes: 240, due: day(2) },
];

/** What waits, where it can go, and who is there to do it. */
export const WorkshopPage = (): ReactElement => (
  <ToastProvider>
    <Workshop />
  </ToastProvider>
);

function Workshop(): ReactElement {
  const toast = useToast();
  const [jobs, setJobs] = useState<readonly UnplannedItem[]>(waiting);
  const [bookings, setBookings] = useState<readonly FloorBooking[]>(today);
  const put = async (id: string | undefined, place: string | undefined, start: Date, end: Date) => {
    const job = jobs.find((each) => each.id === id);
    if (!job || !place) return;
    await wait(300);
    const name = hall.places.find((each) => each.id === place)?.name;
    setBookings((all) => [
      ...all,
      { id: job.id, place, start, end, title: job.title, note: String(job.note), mine: true },
    ]);
    setJobs((all) => all.filter((each) => each.id !== job.id));
    toast.success(`${job.title} Goes to ${name}`, {
      description: `${job.note} is on the board of the workshop.`,
    });
  };
  return (
    <Page
      header={
        <PageHeader
          title="Workshop Bays"
          description="Drag a waiting vehicle onto a bay, or press a free bay and choose the job."
          actions={[{ id: "new", label: "New Job", icon: Plus }]}
        />
      }
    >
      <div className="flex items-start gap-4 max-lg:flex-col">
        <div className="flex flex-col gap-4 max-lg:w-full lg:w-72 lg:shrink-0">
          <UnplannedList
            headingLevel={2}
            label="Waiting Vehicles"
            items={jobs}
            resources={hall.places.filter((each) => !each.closed)}
            resourceLabel="Bay"
            timeZone={ZONE}
            judge={(_job, place) =>
              judgePlace({
                item: null,
                span: { from: Number(place.start), to: Number(place.end) },
                resource: place.resource,
                others: bookings
                  .filter((each) => each.place === place.resource)
                  .map(({ place: resource, ...each }) => ({ ...each, resource })),
                whenBusy: "warn",
                timeZone: ZONE,
              })
            }
            onPlan={(job, place) =>
              put(job.id, place.resource, new Date(place.start), new Date(place.end))
            }
          />
          <section
            aria-labelledby="team"
            className="rounded-card border border-border-subtle-01 bg-layer-01"
          >
            <h2 id="team" className="px-4 pt-3 pb-1 type-heading-01">
              In the Workshop Today
            </h2>
            <ul className="divide-y divide-border-subtle-01 px-4">
              {team.map((person) => (
                <li key={person.name} className="flex items-center gap-3 py-2.5">
                  <Avatar name={person.name} size="sm" />
                  <div className="min-w-0 grow">
                    <p className="flex items-baseline justify-between gap-2 type-body-01">
                      <span className="truncate font-medium">{person.name}</span>
                      <span className="shrink-0 text-text-secondary tabular-nums">
                        {person.hours} of 8 h
                      </span>
                    </p>
                    <p className="mb-1 type-label-01 text-text-secondary">{person.skill}</p>
                    <Meter
                      label={`Hours of ${person.name}`}
                      hideLabel
                      valueText={`${person.hours} of 8 hours`}
                      value={person.hours}
                      max={8}
                      size="sm"
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <FloorPlan
          className="min-w-0 flex-1 max-lg:w-full"
          label="Main Hall"
          headingLevel={2}
          floors={[hall]}
          bookings={bookings}
          unit="bays"
          timeZone={ZONE}
          defaultDate={TODAY}
          defaultHour={10}
          defaultLength={60}
          lengths={[60, 120, 240, 480]}
          hours={[7, 18]}
          bookLabel="Give This Bay"
          bookFor={{
            label: "Job",
            options: jobs.map((job) => ({
              value: job.id,
              label: job.title,
              description: String(job.note),
            })),
          }}
          onBook={({ place, start, end, choice }) => put(choice, place.id, start, end)}
          onCancel={async (booking) => {
            await wait(300);
            setBookings((all) => all.filter((each) => each.id !== booking.id));
            const job = waiting.find((each) => each.id === booking.id);
            if (job) setJobs((all) => [...all, job]);
          }}
        />
      </div>
    </Page>
  );
}
