import { type FloorBooking, FloorPlan, type FloorPlanProps } from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { expect, fireEvent, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { TODAY, wait, ZONE } from "../planning/data";
import { office, officeBookings, parking } from "./data-floors";

const meta = preview.meta({
  title: "Projects, People and Places/Floor Plan",
  component: FloorPlan,
  parameters: { layout: "padded" },
});

function Office({ fails, ...props }: Partial<FloorPlanProps> & { fails?: string }): ReactElement {
  const [bookings, setBookings] = useState<readonly FloorBooking[]>(officeBookings);
  return (
    <FloorPlan
      label="New York Office"
      floors={[office, parking]}
      bookings={bookings}
      timeZone={ZONE}
      defaultDate={TODAY}
      defaultHour={10}
      defaultLength={120}
      onBook={async ({ place, start, end }) => {
        await wait(fails ? 900 : 300);
        if (fails) throw new Error(fails);
        setBookings((all) => [
          ...all,
          { id: `new-${place.id}`, place: place.id, start, end, title: "You", mine: true },
        ]);
      }}
      onCancel={async (booking) => {
        await wait(300);
        setBookings((all) => all.filter((each) => each.id !== booking.id));
      }}
      {...props}
    />
  );
}

/** Slide along the ruler to look at another time, then press a free place to book it. */
export const Overview = meta.story({
  render: () => <Office />,
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole("button", { name: /^D4, Desk, free/ }));
    const details = await screen.findByRole("dialog", { name: "D4" });
    await userEvent.click(
      await within(details).findByRole("button", { name: "Book 10:00 AM to 12:00 PM" }),
    );
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: /^D4, Desk, yours/ })).toBeVisible(),
    );
    await settled();
  },
});

/** The ruler works with the arrow keys as well, and says how much is free. */
export const AnotherTime = meta.story({
  name: "Another Time",
  render: () => <Office />,
  play: async ({ canvas }) => {
    const ruler = await canvas.findByRole("slider", { name: "Time" });
    // Two hours later than ten: five hours after the ruler starts.
    fireEvent.change(ruler, { target: { value: "300" } });
    await waitFor(() =>
      expect(ruler).toHaveAttribute("aria-valuetext", expect.stringMatching(/^12:00 to 2:00 PM/)),
    );
    await settled();
  },
});

/** Another floor with slanted spaces, taken by the day. */
export const Parking = meta.story({
  render: () => (
    <Office
      floor="parking"
      floors={[parking]}
      unit="spaces"
      lengths={[0]}
      defaultLength={0}
      label="Office Parking"
    />
  ),
});

/** The same places in words. A phone starts with this. */
export const AsList = meta.story({
  name: "As a List",
  render: () => <Office defaultView="list" />,
});

/** When booking fails, the place is free again and says why. */
export const BookingFails = meta.story({
  name: "Booking Fails",
  render: () => <Office fails="Theresa was faster by a second." />,
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole("button", { name: /^D4, Desk, free/ }));
    await userEvent.click(await screen.findByRole("button", { name: "Book 10:00 AM to 12:00 PM" }));
    await waitFor(() => expect(canvas.getByText(/Theresa was faster/)).toBeVisible(), {
      timeout: 3000,
    });
    await expect(canvas.getByRole("button", { name: /^D4, Desk, free/ })).toBeVisible();
    await settled();
  },
});

/** On a phone. */
export const OnPhone = meta.story({
  name: "On a Phone",
  render: () => (
    <div className="max-w-[360px]">
      <Office />
    </div>
  ),
});
