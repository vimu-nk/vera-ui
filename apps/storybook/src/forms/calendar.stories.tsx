import { Calendar, type DateRange } from "@vera-ui/react";
import { useState } from "react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Forms/Calendar",
  component: Calendar,
});

function SingleExample() {
  const [day, setDay] = useState<Date | undefined>(new Date(2026, 11, 21));
  return (
    <div className="w-fit rounded-container border border-border-subtle-01 bg-layer-01 p-3">
      <Calendar mode="single" selected={day} onSelect={setDay} defaultMonth={new Date(2026, 11)} />
    </div>
  );
}

export const Single = meta.story({
  render: () => <SingleExample />,
  play: async ({ canvas, userEvent }) => {
    const day = canvas.getByRole("button", { name: /December 24, 2026/ });
    await userEvent.click(day);
    await expect(day.closest("td")).toHaveAttribute("aria-selected", "true");
  },
});

function RangeExample() {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 11, 8),
    to: new Date(2026, 11, 19),
  });
  return (
    <div className="w-fit rounded-container border border-border-subtle-01 bg-layer-01 p-3">
      <Calendar
        mode="range"
        selected={range}
        onSelect={setRange}
        numberOfMonths={2}
        defaultMonth={new Date(2026, 10)}
      />
    </div>
  );
}

export const Range = meta.story({ render: () => <RangeExample /> });

export const WorkingDaysOnly = meta.story({
  name: "Working days only",
  render: () => (
    <div className="w-fit rounded-container border border-border-subtle-01 bg-layer-01 p-3">
      <Calendar
        mode="single"
        defaultMonth={new Date(2026, 11)}
        disabled={[{ dayOfWeek: [0, 6] }, new Date(2026, 11, 25)]}
      />
    </div>
  ),
});

export const MonthAndYearViews = meta.story({
  name: "Month and year views",
  render: () => (
    <div className="w-fit rounded-container border border-border-subtle-01 bg-layer-01 p-3">
      <Calendar
        mode="single"
        captionLayout="dropdown"
        defaultMonth={new Date(1994, 5)}
        startMonth={new Date(1940, 0)}
        endMonth={new Date(2026, 11)}
      />
    </div>
  ),
});
