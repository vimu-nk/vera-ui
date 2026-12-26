import {
  Button,
  type CapacitySpan,
  findTimes,
  judgePlace,
  ResourceSchedule,
  type ResourceScheduleProps,
  type ScheduleChange,
  type ScheduleItem,
  type ScheduleResource,
  UnplannedList,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import {
  at,
  bays,
  day,
  jobs,
  nurses,
  shopHours,
  TODAY,
  visits,
  wait,
  waiting as waitingJobs,
  ZONE,
} from "./data";

const meta = preview.meta({
  title: "Boards and Schedules/Resource Schedule",
  component: ResourceSchedule,
  parameters: { layout: "padded" },
});

const apply = (items: readonly ScheduleItem[], changes: readonly ScheduleChange[]) =>
  items.map((item) => {
    const change = changes.find((each) => each.item.id === item.id);
    return change
      ? { ...item, start: change.start, end: change.end, resource: change.resource }
      : item;
  });

function Workshop({
  start = jobs,
  fails,
  ...props
}: Partial<ResourceScheduleProps> & {
  start?: readonly ScheduleItem[];
  fails?: string;
}): ReactElement {
  const [items, setItems] = useState(start);
  return (
    <ResourceSchedule
      label="Workshop Schedule"
      resourceLabel="Bay"
      resources={bays}
      items={items}
      timeZone={ZONE}
      hours={[7, 18]}
      workingHours={shopHours}
      onChange={async (changes) => {
        await wait(fails ? 900 : 300);
        if (fails) throw new Error(fails);
        setItems((all) => apply(all, changes));
      }}
      {...props}
    />
  );
}

/** Drag a job to another time or bay, or drag its end. The outline shows where it was planned. */
export const OneDay = meta.story({
  name: "One Day",
  render: () => <Workshop />,
  play: async ({ canvas }) => {
    const brake = await canvas.findByRole("button", { name: /^Brake Check, TAH-4573/ });
    brake.focus();
    // One quarter later, one bay down, with the keyboard.
    await userEvent.keyboard(" {ArrowRight}{ArrowDown}{ArrowDown}{Enter}");
    await waitFor(() =>
      expect(
        canvas.getByRole("button", {
          name: /^Brake Check, TAH-4573, .*11:15 AM to 12:15 PM, Bay 3/,
        }),
      ).toBeVisible(),
    );
    await settled();
  },
});

/** Every job also has a form, for people who do not drag. It warns while they choose. */
export const MoveTo = meta.story({
  name: "Move Without Dragging",
  render: () => <Workshop />,
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole("button", { name: /^Oil Change, RKE-6421/ }));
    const details = await screen.findByRole("dialog");
    await userEvent.click(within(details).getByRole("button", { name: "Move To…" }));
    const time = await screen.findByLabelText("Starts, Time");
    await userEvent.clear(time);
    await userEvent.type(time, "11:30 AM");
    await userEvent.tab();
    await waitFor(() => expect(screen.getByText(/Overlaps Brake Check/)).toBeVisible(), {
      timeout: 4000,
    });
    await settled();
  },
});

export const OneWeek = meta.story({
  name: "One Week",
  render: () => <Workshop defaultView="week" />,
});

export const OneMonth = meta.story({
  name: "One Month",
  render: () => <Workshop defaultView="month" />,
});

/** A job that lands on others moves them along. Locked ones stay, and nothing can go over them. */
export const PushAlong = meta.story({
  name: "Others Move Along",
  // The job lands after 1 PM, when the shop is closed on Saturdays, so this day is like the others.
  render: () => (
    <Workshop
      whenBusy="push"
      workingHours={{ days: { ...shopHours.days, 6: shopHours.days[1] ?? [] } }}
    />
  ),
  play: async ({ canvas }) => {
    const brake = await canvas.findByRole("button", { name: /^Brake Check, TAH-4573/ });
    brake.focus();
    await userEvent.keyboard(` ${"{ArrowRight}".repeat(9)}`);
    await waitFor(() => expect(canvas.getByText("Oil Change moves along")).toBeVisible());
    await settled();
  },
});

/** Visits with time on the road. Two that touch on the road count as an overlap. */
export const TravelTime = meta.story({
  name: "People and Travel Time",
  render: () => (
    <Workshop
      label="Home Visits"
      resourceLabel="Person"
      resources={nurses}
      start={visits}
      check={(item, place) =>
        place.resource === "p4" && item?.title !== "Training" ? "Kevin can't visit alone yet" : null
      }
    />
  ),
});

/** When saving fails, the job glides back to where it was and the reason stays on the page. */
export const SavingFails = meta.story({
  name: "When Saving Fails",
  render: () => <Workshop fails="Someone else moved this job a minute ago." />,
  play: async ({ canvas }) => {
    const tire = await canvas.findByRole("button", { name: /^Tire Change, LLO-6724/ });
    tire.focus();
    await userEvent.keyboard(" {ArrowDown}{Enter}");
    await waitFor(
      () => expect(canvas.getByText(/Tire Change is back where it was/)).toBeVisible(),
      { timeout: 4000 },
    );
    await settled();
  },
});

const spans: CapacitySpan[] = [7, 9, 11, 13, 15].map((hour, i) => ({
  id: String(hour),
  label: `${hour % 12 || 12} to ${(hour + 2) % 12 || 12} ${hour + 2 < 12 ? "AM" : "PM"}`,
  used: [6, 9.5, 8, 4, 2][i] ?? 0,
  capacity: [8, 8, 8, 10, 10][i] ?? 0,
  from: at(TODAY, hour).getTime(),
  to: at(TODAY, hour + 2).getTime(),
}));

function WithList(): ReactElement {
  const [items, setItems] = useState<readonly ScheduleItem[]>(jobs);
  const [left, setLeft] = useState(waitingJobs);
  const plan = (id: string, place: Pick<ScheduleItem, "start" | "end" | "resource">) => {
    const job = left.find((each) => each.id === id);
    if (!job) return;
    setLeft(left.filter((each) => each !== job));
    setItems([...items, { id, title: job.title, note: job.note, color: job.color, ...place }]);
  };
  return (
    <div className="flex items-start gap-4 max-lg:flex-col">
      <UnplannedList
        className="lg:w-80 lg:shrink-0"
        items={left}
        onPlan={(item, place) => plan(item.id, place)}
        resources={bays}
        resourceLabel="Bay"
        timeZone={ZONE}
        suggest={(item) =>
          findTimes({
            minutes: item.minutes,
            items,
            resources: bays,
            from: at(day(1), 8),
            workingHours: shopHours,
            timeZone: ZONE,
          })
        }
        judge={(_job, place) =>
          judgePlace({
            item: null,
            span: { from: Number(place.start), to: Number(place.end) },
            resource: place.resource,
            others: items.filter((each) => each.resource === place.resource),
            whenBusy: "warn",
            hours: shopHours,
            timeZone: ZONE,
          })
        }
      />
      <ResourceSchedule
        className="flex-1 max-lg:w-full"
        label="Workshop Schedule"
        resourceLabel="Bay"
        resources={bays}
        items={items}
        timeZone={ZONE}
        hours={[7, 17]}
        workingHours={shopHours}
        onChange={(changes) => setItems(apply(items, changes))}
        onPlan={plan}
        capacity={{ label: "Mechanic Hours", unit: "h", spans }}
      />
    </div>
  );
}

/** Drag a job from the list onto a bay, or press Find a Time for the first free places. */
export const Unplanned = meta.story({
  name: "Unplanned List and Capacity",
  render: () => <WithList />,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Find a Time for Headlight Adjustment" }),
    );
    const popover = await screen.findByRole("dialog");
    await userEvent.click(
      (await within(popover).findAllByRole("button", { name: /Bay/ }))[0] as HTMLElement,
    );
    await waitFor(() => expect(canvas.queryByText("Headlight Adjustment")).not.toBeInTheDocument());
    await settled();
  },
});

/** Drag on an empty spot, or press Add, and your own form gets the place. */
export const AddByDragging = meta.story({
  name: "Add by Dragging",
  render: function Render() {
    const [items, setItems] = useState<readonly ScheduleItem[]>(jobs);
    return (
      <Workshop
        key={items.length}
        start={items}
        createLabel="Add Job"
        onCreate={(place) =>
          setItems([...items, { id: `n${items.length}`, title: "New Job", ...place }])
        }
      />
    );
  },
});

const fleet: ScheduleResource[] = Array.from({ length: 300 }, (_, i) => ({
  id: `van-${i}`,
  name: `Van ${i + 1}`,
  description: ["New York", "Albany", "Baltimore"][i % 3],
}));
const trips: ScheduleItem[] = fleet.flatMap((van, i) =>
  [0, 1, 2, 3].map((n) => {
    const start = 6.5 + n * 3 + (i % 4) * 0.25;
    return {
      id: `${van.id}-${n}`,
      title: ["School Run", "Parcel Round", "Staff Transport", "Laundry Pickup"][(i + n) % 4] ?? "",
      resource: van.id,
      start: at(TODAY, start),
      end: at(TODAY, start + 1.5 + ((i + n) % 3) * 0.5),
      color: (["blue", "teal", "purple", "gray"] as const)[(i + n) % 4],
    };
  }),
);

/** 300 rows and 1,200 trips. Only the rows in sight are drawn. */
export const ManyRows = meta.story({
  name: "Many Rows",
  render: () => (
    <Workshop
      label="Fleet Schedule"
      resourceLabel="Vehicle"
      resources={fleet}
      start={trips}
      workingHours={undefined}
      maxHeight={480}
      toolbar={<Button variant="secondary">Filters</Button>}
    />
  ),
  play: async ({ canvas }) => {
    await canvas.findByText("Van 1");
    await expect(canvas.queryByText("Van 300")).not.toBeInTheDocument();
  },
});
