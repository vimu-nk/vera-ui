import { DatePicker, Field, TextInput, TimeInput } from "@vera-ui/react";
import { useState } from "react";
import { expect, fn, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Forms/Date Picker",
  component: DatePicker,
  args: { onValueChange: fn(), locale: "en-US" },
  render: (args) => (
    <div className="w-72">
      <Field label="Invoice Date" description="For example, 12/21/2026.">
        <DatePicker {...args} />
      </Field>
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Invoice Date" });
    await userEvent.type(input, "1/5/2027");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(new Date(2027, 0, 5));
    await userEvent.tab();
    // Away from the field, the month is written out so the day and month cannot be mixed up.
    await expect(input).toHaveValue("January 5, 2027");
    await userEvent.click(input);
    await expect(input).toHaveValue("01/05/2027");
  },
});

/** In a column with other fields, the button sits at the end of the box. */
export const FullWidth = meta.story({
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <Field label="Invoice Number">
        <TextInput defaultValue="INV-2087" />
      </Field>
      <Field label="Invoice Date">
        <DatePicker className="w-full" defaultValue={new Date(2026, 11, 21)} />
      </Field>
      <Field label="Pickup">
        <TimeInput className="w-full" defaultValue="09:30" />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const edge = canvas.getByRole("textbox", { name: "Invoice Number" }).parentElement;
    const right = edge?.getBoundingClientRect().right ?? 0;
    for (const name of ["Choose Date", "Choose Time"]) {
      const button = canvas.getByRole("button", { name }).getBoundingClientRect();
      await expect(right - button.right).toBeLessThan(8);
    }
  },
});

export const PickFromCalendar = meta.story({
  name: "Pick from calendar",
  args: { defaultValue: new Date(2026, 11, 21) },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Choose Date" }));
    const dialog = await screen.findByRole("dialog", { name: "Choose Date" });
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: /December 23, 2026/ }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(new Date(2026, 11, 23));
    // Focus comes back to the field, which shows the typing format while it has focus.
    await waitFor(() =>
      expect(canvas.getByRole("textbox", { name: "Invoice Date" })).toHaveValue("12/23/2026"),
    );
  },
});

export const Invalid = meta.story({
  name: "Typed date not valid",
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Invoice Date" });
    await userEvent.type(input, "02/31/2027");
    await userEvent.tab();
    await waitFor(() => expect(input).toHaveAttribute("aria-invalid", "true"));
    await waitFor(() => expect(canvas.getByText(/Enter a date like/)).toBeVisible());
  },
});

function Saved() {
  const [date, setDate] = useState<Date | null>(new Date(2027, 4, 1));
  return (
    <div className="w-72">
      <Field label="Invoice Date">
        <DatePicker
          locale="en-US"
          min={new Date(2027, 0, 1)}
          max={new Date(2027, 11, 31)}
          value={date}
          onValueChange={setDate}
        />
      </Field>
      <p data-testid="saved">{date ? date.toDateString() : "nothing"}</p>
    </div>
  );
}
/** The app never holds a date that the field doesn't show. */
export const ValueFollowsTheText = meta.story({
  render: () => <Saved />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>("textbox", { name: "Invoice Date" });
    const saved = canvas.getByTestId("saved");
    // With Tab all of it is selected, also after it changed to the typing format.
    await userEvent.tab();
    await expect(input).toHaveValue("05/01/2027");
    await expect([input.selectionStart, input.selectionEnd]).toEqual([0, 10]);
    await userEvent.keyboard("2/31/2027");
    await expect(input).toHaveValue("2/31/2027");
    await expect(saved).toHaveTextContent("nothing");
    // A real date outside the limits stays in the field too, with the reason below.
    await userEvent.clear(input);
    await userEvent.type(input, "6/2/2028");
    await expect(saved).toHaveTextContent("nothing");
    await userEvent.tab();
    await expect(input).toHaveValue("06/02/2028");
    await waitFor(() => expect(canvas.getByText(/Choose a date from/)).toBeVisible());
    await userEvent.clear(input);
    await userEvent.type(input, "6/2/2027");
    await expect(saved).toHaveTextContent("Wed Jun 02 2027");
  },
});

export const Limits = meta.story({
  name: "With limits",
  args: {
    min: new Date(2026, 11, 1),
    max: new Date(2027, 0, 31),
    disabledDays: { dayOfWeek: [0, 6] },
  },
  render: (args) => (
    <div className="w-72">
      <Field label="Delivery Date" description="Weekdays in December or January.">
        <DatePicker {...args} />
      </Field>
    </div>
  ),
});

export const DayFirst = meta.story({
  name: "Day before month",
  args: { locale: "en-GB", defaultValue: new Date(2026, 11, 21) },
  render: (args) => (
    <div className="w-72">
      <Field label="Invoice Date" description="For example, 21/12/2026.">
        <DatePicker {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Invoice Date" });
    await expect(input).toHaveValue("21 December 2026");
    await userEvent.clear(input);
    await userEvent.type(input, "5/1/2027");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(new Date(2027, 0, 5));
  },
});

export const MonthAndYearViews = meta.story({
  name: "Month and year views",
  args: { defaultValue: new Date(1992, 5, 14) },
  render: (args) => (
    <div className="w-72">
      <Field label="Date of Birth" description="For example, 6/14/1992.">
        <DatePicker {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Choose Date" }));
    const dialog = await screen.findByRole("dialog", { name: "Choose Date" });
    await waitFor(() => expect(dialog).toBeVisible());
    // The year opens a year view in the same card, 20 years a page.
    await userEvent.click(screen.getByRole("button", { name: "Choose Year: 1992" }));
    const years = await screen.findByRole("group", { name: "Years 1980 to 1999" });
    await waitFor(() => expect(years).toBeVisible());
    await expect(screen.getByRole("button", { name: "1992" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Previous 20 Years" }));
    await expect(screen.getByRole("group", { name: "Years 1960 to 1979" })).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Next 20 Years" }));
    await userEvent.click(screen.getByRole("button", { name: "1990" }));
    // Then the months of that year, then the days.
    const months = await screen.findByRole("group", { name: "Months in 1990" });
    await waitFor(() => expect(months).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "March 1990" }));
    const day = await screen.findByRole("button", { name: /March 14, 1990/ });
    await waitFor(() => expect(day).toBeVisible());
    // Escape in the month view steps back to the days and keeps the card open.
    await userEvent.click(screen.getByRole("button", { name: "Choose Month: March" }));
    await screen.findByRole("group", { name: "Months in 1990" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /March 14, 1990/ })).toBeVisible(),
    );
    await expect(dialog).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: /March 14, 1990/ }));
    await waitFor(() => expect(canvas.getByRole("textbox")).toHaveValue("03/14/1990"));
  },
});
