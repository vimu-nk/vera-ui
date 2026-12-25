import {
  type PlannedShift,
  type ShiftLeave,
  type ShiftPattern,
  type ShiftPerson,
  ShiftSchedule,
  type ShiftScheduleProps,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { faces } from "../data-display/data";
import { settled } from "../layout/settled";
import { MONDAY, wait, weekday, ZONE } from "./data";

const meta = preview.meta({
  title: "Boards and Schedules/Shift Schedule",
  component: ShiftSchedule,
  parameters: { layout: "padded" },
});

const patterns: ShiftPattern[] = [
  { id: "early", name: "Early", from: "06:00", to: "14:00", color: "teal" },
  { id: "late", name: "Late", from: "14:00", to: "22:00", color: "blue" },
  { id: "night", name: "Night", from: "22:00", to: "06:00", color: "purple" },
];
const people: ShiftPerson[] = [
  { id: "nicole", name: "Nicole Parker", image: faces.nicole, contract: 40 },
  { id: "roger", name: "Roger Bennett", image: faces.roger, contract: 40 },
  { id: "diana", name: "Diana Foster", image: faces.diana, contract: 24 },
  { id: "kevin", name: "Kevin Shaw", contract: 40 },
  { id: "alice", name: "Alice Whitman", contract: 32 },
];
const leave: ShiftLeave[] = [
  { id: "l1", person: "kevin", name: "Vacation", from: weekday(3), to: weekday(6) },
];
/** One letter for each day from Monday: Early, Late, Night, or a dot for a day off. */
const week = (person: string, letters: string, from = 0): PlannedShift[] =>
  [...letters].flatMap((letter, i) => {
    const pattern = patterns.find((each) => each.name[0] === letter);
    return pattern
      ? [
          {
            id: `${person}-${from + i}`,
            person,
            day: weekday(from + i),
            from: pattern.from,
            to: pattern.to,
            pattern: pattern.id,
          },
        ]
      : [];
  });
const shifts: PlannedShift[] = [
  ...week("nicole", "EEEEE..", -7),
  ...week("roger", "LLL.LL.", -7),
  ...week("diana", "..NNN..", -7),
  ...week("kevin", "NN..EEE", -7),
  ...week("nicole", "EEELE.."),
  ...week("roger", "LLLLLL."),
  ...week("diana", "..NNN.."),
  ...week("kevin", "NN....."),
  ...week("alice", "L..EEE."),
  { id: "o1", person: null, day: weekday(5), from: "14:00", to: "22:00", pattern: "late" },
  { id: "o2", person: null, day: weekday(6), from: "06:00", to: "14:00", pattern: "early" },
];

function Schedule({
  start = shifts,
  ...props
}: Partial<ShiftScheduleProps> & { start?: PlannedShift[] }): ReactElement {
  const [all, setAll] = useState(start);
  return (
    <ShiftSchedule
      label="Ward Schedule"
      personLabel="Nurse"
      people={people}
      patterns={patterns}
      leave={leave}
      shifts={all}
      timeZone={ZONE}
      needs={(day) => (day >= weekday(5) && day <= weekday(6) ? 2 : 4)}
      onChange={async (next) => {
        await wait(200);
        setAll(next);
      }}
      {...props}
    />
  );
}

/** Hours against the contract, leave, open shifts, and a short night that is told on the shift. */
export const Default = meta.story({
  name: "One Week",
  render: () => <Schedule />,
  play: async ({ canvas }) => {
    // The late shift on Thursday leaves Nicole too little rest before Friday.
    await expect(
      await canvas.findByRole("button", { name: /^Early.*Nicole.*Only 8 h rest, 11 h needed/ }),
    ).toBeVisible();
  },
});

/** Press a shift to give it to someone else, or another day or time. Problems show as people choose. */
export const MoveTo = meta.story({
  name: "Move Without Dragging",
  render: () => <Schedule />,
  play: async ({ canvas }) => {
    await userEvent.click(
      await canvas.findByRole("button", { name: /^Night.*Kevin Shaw, Monday/ }),
    );
    const popover = within(await screen.findByRole("dialog"));
    await userEvent.click(popover.getByRole("combobox", { name: "Nurse" }));
    await userEvent.click(await screen.findByRole("option", { name: "Roger Bennett" }));
    await waitFor(() => expect(popover.getByText("Only 8 h rest, 11 h needed")).toBeVisible());
    await settled();
  },
});

/** Choose a shift like a brush, then press the days. Press again to take it away. */
export const Paint = meta.story({
  name: "Paint Shifts",
  render: () => <Schedule start={shifts.filter((each) => each.person !== "alice")} />,
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole("button", { name: /^Early 6 AM to 2 PM/ }));
    const free = () =>
      canvas.getAllByRole("button", { name: /^Add Shift, Alice/ })[0] as HTMLElement;
    await userEvent.click(free());
    await userEvent.click(free());
    await userEvent.click(free());
    await waitFor(() =>
      expect(canvas.getAllByRole("button", { name: /^Early.*Alice/ })).toHaveLength(3),
    );
    await settled();
  },
});

/** An empty week takes over the last one, without the days people are on leave. */
export const CopyWeek = meta.story({
  name: "Copy Last Week",
  render: () => <Schedule start={shifts.filter((each) => each.day < MONDAY)} />,
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole("button", { name: "Copy Last Week" }));
    await waitFor(() =>
      expect(canvas.getAllByRole("button", { name: /^Early.*Nicole/ })).toHaveLength(5),
    );
    await settled();
  },
});

export const ReadOnly = meta.story({
  name: "Read Only",
  render: () => <Schedule onChange={undefined} needs={undefined} />,
});
