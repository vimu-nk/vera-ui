import { Button } from "@vera-ui/react";
import { VesselSchedule } from "@vera-ui/shipping";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { NOW, sailings, stops } from "./data-service";

const meta = preview.meta({
  title: "Shipping/Vessel Schedule",
  component: VesselSchedule,
  parameters: { layout: "padded" },
  args: { label: "Pacific Atlantic 2", stops, sailings, now: NOW },
});

/** Each row is the line of one voyage, with the vessel where she is now. */
export const Overview = meta.story({
  render: () => (
    <VesselSchedule label="Pacific Atlantic 2" stops={stops} sailings={sailings} now={NOW} />
  ),
  play: async ({ canvas }) => {
    const call = canvas.getByRole("button", { name: /^Vera Horizon in Oakland/ });
    call.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(
      canvas.getByRole("button", { name: /^Vera Horizon in Los Angeles/ }),
    ).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(
      canvas.getByRole("button", { name: /^Vera Meridian in Los Angeles/ }),
    ).toHaveFocus();
  },
});

/** The same service on one clock: outlines are the plan, solid blocks happened. */
export const OnOneClock = meta.story({
  name: "On One Clock",
  render: () => (
    <VesselSchedule
      label="Pacific Atlantic 2"
      stops={stops}
      sailings={sailings}
      now={NOW}
      defaultView="time"
      timeZone="America/Los_Angeles"
    />
  ),
});

export const CallTimes = meta.story({
  name: "Times of a Call",
  render: () => (
    <VesselSchedule
      label="Pacific Atlantic 2"
      stops={stops}
      sailings={sailings}
      now={NOW}
      onSelect={() => {}}
      renderDetails={() => (
        <Button variant="secondary" size="sm" className="mt-3">
          Open Voyage
        </Button>
      )}
    />
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^Vera Horizon in Savannah/ }));
    const details = await screen.findByRole("dialog", { name: "Vera Horizon in Savannah" });
    await waitFor(() => expect(within(details).getByText("Slower to save fuel")).toBeVisible());
    await settled();
  },
});

export const OnPhone = meta.story({
  name: "On a Phone",
  render: () => (
    <div className="max-w-[360px]">
      <VesselSchedule label="Pacific Atlantic 2" stops={stops} sailings={sailings} now={NOW} />
    </div>
  ),
  play: async ({ canvas }) => {
    const more = canvas.getAllByRole("button", { name: "Show All 7 Ports" })[0] as HTMLElement;
    await userEvent.click(more);
    await expect(canvas.getByRole("button", { name: "Show Less" })).toBeVisible();
  },
});
