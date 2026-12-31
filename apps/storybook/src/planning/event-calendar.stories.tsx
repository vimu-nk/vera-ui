import {
  EventCalendar,
  type EventCalendarProps,
  repeatItems,
  type ScheduleItem,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { at, day, shopHours, TODAY, wait, weekday, ZONE } from "./data";

const meta = preview.meta({
  title: "Boards and Schedules/Event Calendar",
  component: EventCalendar,
  parameters: { layout: "padded" },
});

const standup: ScheduleItem = {
  id: "standup",
  title: "Morning Meeting",
  note: "Room 2",
  start: at(weekday(-28), 9),
  end: at(weekday(-28), 9.5),
  color: "gray",
};
const events: ScheduleItem[] = [
  {
    id: "e1",
    title: "Grade 11 Math",
    note: "Hall A, 180 students",
    start: at(TODAY, 8.5),
    end: at(TODAY, 11.5),
    color: "purple",
  },
  {
    id: "e2",
    title: "Interview, Driver",
    note: "Theresa Johnson",
    start: at(TODAY, 11),
    end: at(TODAY, 12),
  },
  {
    id: "e3",
    title: "Payroll Review",
    note: "Room 4",
    start: at(TODAY, 14),
    end: at(TODAY, 15),
    color: "teal",
  },
  {
    id: "e4",
    title: "Grade 11 Science",
    note: "Hall B, 164 students",
    start: at(day(1), 8.5),
    end: at(day(1), 10.5),
    color: "purple",
  },
  {
    id: "e5",
    title: "Grade 10 History",
    note: "Hall A, 92 students",
    start: at(day(2), 13),
    end: at(day(2), 15),
    color: "purple",
  },
  { id: "e6", title: "Exam Season", start: day(0), end: day(5), color: "orange", locked: true },
  { id: "e7", title: "Fire Drill", start: at(day(-1), 10), end: at(day(-1), 10.5), color: "teal" },
  { id: "e8", title: "Roger on Leave", start: day(-2), end: day(-1), color: "gray" },
  {
    id: "e9",
    title: "Supplier Visit",
    note: "Lansdowne Traders",
    start: at(day(1), 13.5),
    end: at(day(1), 15),
  },
  {
    id: "e10",
    title: "Budget Workshop",
    start: at(day(6), 9),
    end: at(day(6), 12),
    color: "teal",
  },
  { id: "e11", title: "Interview, Accountant", start: at(TODAY, 15.5), end: at(TODAY, 16.5) },
  {
    id: "e12",
    title: "Laptop Handover",
    start: at(TODAY, 16),
    end: at(TODAY, 16.5),
    color: "teal",
  },
  ...repeatItems(
    standup,
    { every: 1, unit: "week", on: [1, 2, 3, 4, 5] },
    { from: weekday(-28), to: weekday(48), timeZone: ZONE },
  ),
];

function Calendar(props: Partial<EventCalendarProps>): ReactElement {
  const [items, setItems] = useState<readonly ScheduleItem[]>(events);
  return (
    <EventCalendar
      label="School Calendar"
      items={items}
      timeZone={ZONE}
      workingHours={{ days: { ...shopHours.days, 0: [] } }}
      onChange={async (changes) => {
        await wait(250);
        setItems((all) =>
          all.map((item) => {
            const change = changes.find((each) => each.item.id === item.id);
            return change ? { ...item, start: change.start, end: change.end } : item;
          }),
        );
      }}
      onCreate={(place) =>
        setItems((all) => [...all, { id: `n${all.length}`, title: "New Event", ...place }])
      }
      {...props}
    />
  );
}

/** Whole days run as bars, things with a time are lines. A full day says how much more there is. */
export const Month = meta.story({
  name: "Month",
  render: () => <Calendar />,
});

/** A week starts on Sunday, Monday or Saturday, whatever the region is used to. */
export const FirstDayOfTheWeek = meta.story({
  name: "First Day of the Week",
  render: () => (
    <div className="flex flex-col gap-8">
      {([0, 1, 6] as const).map((first) => (
        <Calendar key={first} label={`Starts on ${first}`} weekStartsOn={first} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const [first, name] of [
      [0, "Sunday"],
      [1, "Monday"],
      [6, "Saturday"],
    ]) {
      const calendar = within(canvas.getByRole("region", { name: `Starts on ${first}` }));
      const [day] = await calendar.findAllByRole("button", { name: /^Open / });
      await expect(day).toHaveAccessibleName(expect.stringContaining(`Open ${name}`));
    }
  },
});

/** In a narrow month the times give way, so an event is never cut in half. */
export const MonthInLessSpace = meta.story({
  name: "Month in Less Space",
  render: () => (
    <div data-testid="space" className="w-[60rem]">
      <Calendar />
    </div>
  ),
  play: async ({ canvas }) => {
    const space = canvas.getByTestId("space");
    await canvas.findAllByRole("button", { name: /^Morning Meeting/ });
    for (const width of ["58rem", "63rem", "66rem", "80rem", "60rem"]) {
      space.style.width = width;
      const cut = [...space.querySelectorAll("[data-item]")].filter((event) => {
        const box = event.getBoundingClientRect();
        return [...event.querySelectorAll("[aria-hidden] span")].some((part) => {
          const { top, bottom, height } = part.getBoundingClientRect();
          return height > 0 && (top < box.top - 1 || bottom > box.bottom + 1);
        });
      });
      await expect(cut).toEqual([]);
    }
  },
});

/** Drag to move, drag an end to change the length, drag on an empty spot to add. */
export const Week = meta.story({
  name: "Week",
  render: () => <Calendar defaultView="week" hours={[7, 19]} />,
  play: async ({ canvas }) => {
    const review = await canvas.findByRole("button", { name: /^Payroll Review/ });
    review.focus();
    await userEvent.keyboard(" {ArrowUp}{ArrowUp}{Enter}");
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: /^Payroll Review.*1:30 to 2:30 PM/ }),
      ).toBeVisible(),
    );
    await settled();
  },
});

export const Day = meta.story({
  name: "Day",
  render: () => <Calendar defaultView="day" hours={[7, 19]} />,
});

/** A list, day after day. The line shows where the day is now. */
export const AgendaView = meta.story({
  name: "Agenda",
  render: () => (
    <div className="max-w-xs">
      <Calendar defaultView="agenda" />
    </div>
  ),
  play: async ({ canvas }) => {
    // A time stays on one line, also "11:00 AM" where there is little room.
    const [time] = await canvas.findAllByText("11:00 AM");
    await expect(time?.getBoundingClientRect().height).toBeLessThan(20);
  },
});

/** The details hold a small form with the same moves, and your own rules speak up in it. */
export const MoveWithRules = meta.story({
  name: "Move Without Dragging",
  render: () => (
    <Calendar
      defaultView="week"
      hours={[7, 19]}
      check={(item, place) =>
        item?.title.startsWith("Grade") && new Date(place.end).getTime() > at(TODAY, 24).getTime()
          ? "Exams must be over today"
          : null
      }
    />
  ),
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole("button", { name: /^Grade 11 Math/ }));
    const details = await screen.findByRole("dialog");
    await userEvent.click(within(details).getByRole("button", { name: "Move To…" }));
    const time = await screen.findByLabelText("Starts, Time");
    await userEvent.clear(time);
    await userEvent.type(time, "22:30");
    await userEvent.tab();
    await waitFor(() => expect(screen.getByText("Exams must be over today")).toBeVisible(), {
      timeout: 4000,
    });
    await settled();
  },
});
