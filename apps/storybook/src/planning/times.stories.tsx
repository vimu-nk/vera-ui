import {
  Button,
  DateTimePicker,
  Field,
  RepeatPicker,
  type RepeatRule,
  type RepeatScope,
  RepeatScopeDialog,
  toInstant,
  WorkingHours,
  type WorkingWeek,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { at, shopHours, ZONE } from "./data";

/** Five hours from UTC, so what is saved differs from what is shown. */
const NEW_YORK = "America/New_York";

const meta = preview.meta({
  title: "Boards and Schedules/Times, Repeats and Hours",
  component: DateTimePicker,
  parameters: { layout: "padded" },
});

const DAY = "2027-03-10";

function Arrival({ start, timeZone }: { start: Date | null; timeZone: string }): ReactElement {
  const [value, setValue] = useState(start);
  return (
    <div className="flex flex-col gap-3">
      <DateTimePicker
        aria-label="Arrival"
        value={value}
        onValueChange={setValue}
        timeZone={timeZone}
      />
      <span className="type-helper-01 text-text-secondary">
        Saved as{" "}
        <span data-testid="saved" className="tabular-nums">
          {value ? value.toISOString() : "nothing yet"}
        </span>
      </span>
    </div>
  );
}

/** One field for a moment. It keeps the zone in sight, and saves one exact moment in UTC. */
export const DateAndTime = meta.story({
  name: "Date and Time Picker",
  render: () => <Arrival start={toInstant(DAY, "09:30", NEW_YORK)} timeZone={NEW_YORK} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("saved")).toHaveTextContent("2027-03-10T14:30:00.000Z");
    const time = canvas.getByLabelText("Arrival, Time");
    await userEvent.clear(time);
    await userEvent.type(time, "2:15 PM{Enter}");
    await userEvent.tab();
    await waitFor(() =>
      expect(canvas.getByTestId("saved")).toHaveTextContent("2027-03-10T19:15:00.000Z"),
    );
  },
});

/** In a Field, with the label and the help every other field has. */
export const InAField = meta.story({
  name: "Date and Time Picker in a Field",
  render: () => (
    <Field label="Interview" description="The candidate gets an invitation in their own time zone.">
      <DateTimePicker
        defaultValue={at(DAY, 15)}
        timeZone={ZONE}
        listStart="08:00"
        listEnd="18:00"
      />
    </Field>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "Interview" })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Interview, Day" })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Interview, Time" })).toBeVisible();
  },
});

/** On the night the clocks go back, 1:30 AM comes twice. People choose which one they mean. */
export const ClocksGoBack = meta.story({
  name: "When a Time Comes Twice",
  render: () => <Arrival start={new Date("2027-11-07T05:30:00Z")} timeZone="America/New_York" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: /Second/ }));
    await waitFor(() =>
      expect(canvas.getByTestId("saved")).toHaveTextContent("2027-11-07T06:30:00.000Z"),
    );
    await settled();
  },
});

/** In spring an hour is skipped. The time moves on by itself, and says so. */
export const ClocksGoForward = meta.story({
  name: "When a Time Is Skipped",
  render: () => <Arrival start={new Date("2027-03-14T05:30:00Z")} timeZone="America/New_York" />,
  play: async ({ canvas }) => {
    const time = canvas.getByLabelText("Arrival, Time");
    await userEvent.clear(time);
    await userEvent.type(time, "02:30");
    await userEvent.tab();
    await waitFor(
      () => expect(canvas.getByText(/skip 2:30 AM.*so this is now 3:30 AM/)).toBeVisible(),
      { timeout: 4000 },
    );
    await settled();
  },
});

function Repeat({ first }: { first: RepeatRule | null }): ReactElement {
  const [rule, setRule] = useState<RepeatRule | null>(first);
  return (
    <div className="max-w-xl">
      <Field label="Repeats">
        <RepeatPicker start="2027-01-13" value={rule} onValueChange={setRule} />
      </Field>
    </div>
  );
}

/** The usual answers follow the day it starts on, and the next days are always there to check. */
export const RepeatUsual = meta.story({
  name: "Repeat Picker",
  render: () => <Repeat first={{ every: 1, unit: "month", by: "date" }} />,
});

/** Custom takes any number of days, weeks, months or years, and reads the rule back. */
export const RepeatCustom = meta.story({
  name: "Repeat Picker, Custom",
  render: () => <Repeat first={{ every: 2, unit: "week", on: [1, 3], times: 10 }} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Friday" }));
    await expect(canvas.getByRole("status")).toHaveTextContent(/Friday/);
    await settled();
  },
});

const answers: Record<RepeatScope, string> = {
  this: "Only this one starts at 10:00 AM.",
  following: "This one and all that follow start at 10:00 AM.",
  all: "All of them start at 10:00 AM.",
};

function Meeting(): ReactElement {
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState<RepeatScope | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-3 type-body-compact-01">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Move to 10:00 AM
      </Button>
      <span className="text-text-secondary">
        {scope ? answers[scope] : "Nothing has changed yet."}
      </span>
      <RepeatScopeDialog
        open={open}
        onOpenChange={setOpen}
        title="Team Meeting"
        onChoose={setScope}
      />
    </div>
  );
}

/** Asked when one of a row is changed: only this one, all that follow, or all of them. */
export const RepeatWhich = meta.story({
  name: "Which Ones to Change",
  render: () => <Meeting />,
  play: async ({ canvas }) => {
    const ask = () => userEvent.click(canvas.getByRole("button", { name: "Move to 10:00 AM" }));
    const gone = () => waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    // Every way out works, and none of them changes anything.
    await ask();
    await userEvent.click(within(await screen.findByRole("dialog")).getByLabelText("Close"));
    await gone();
    await ask();
    await screen.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    await gone();
    await expect(canvas.getByText("Nothing has changed yet.")).toBeVisible();
    await ask();
    const dialog = within(await screen.findByRole("dialog"));
    await userEvent.click(dialog.getByRole("radio", { name: /All That Follow/ }));
    await userEvent.click(dialog.getByRole("button", { name: "Change" }));
    await gone();
    await expect(canvas.getByText("This one and all that follow start at 10:00 AM.")).toBeVisible();
    await settled();
  },
});

function Hours(): ReactElement {
  const [week, setWeek] = useState<WorkingWeek>({
    days: { ...shopHours.days, 0: [], 6: [{ from: "08:00", to: "13:00" }] },
    special: [
      { day: "2026-12-25", name: "Christmas Day" },
      { day: "2026-12-31", name: "Stock Count", open: [{ from: "08:00", to: "12:00" }] },
    ],
  });
  return <WorkingHours value={week} onValueChange={setWeek} />;
}

/** Hours for each weekday, with breaks, and the days that are different. */
export const OpenHours = meta.story({
  name: "Working Hours",
  render: () => <Hours />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("switch", { name: "Sunday" }));
    await expect(canvas.getByLabelText("Sunday, Opens")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Copy Friday to All Open Days" }));
    await waitFor(() => expect(canvas.getByLabelText("Sunday, Opens, Part 2")).toBeVisible());
    await settled();
  },
});

/** On a phone the end of a time goes below its start, and nothing runs out of the card. */
export const OpenHoursNarrow = meta.story({
  name: "Working Hours on a Phone",
  render: () => (
    <div className="w-80">
      <Hours />
    </div>
  ),
  play: async ({ canvas }) => {
    const card = canvas.getByRole("region", { name: "Working Hours" });
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
    const start = canvas.getByLabelText("Saturday, Opens").getBoundingClientRect();
    const end = canvas.getByLabelText("Saturday, Closes").getBoundingClientRect();
    await expect(end.top).toBeGreaterThan(start.bottom);
    await expect(end.left).toBe(start.left);
  },
});

/** Only to read, for a branch page or a customer. */
export const OpenHoursReadOnly = meta.story({
  name: "Working Hours, Read Only",
  render: () => (
    <WorkingHours
      readOnly
      defaultValue={{ ...shopHours, special: [{ day: "2026-12-25", name: "Christmas Day" }] }}
    />
  ),
});
