import { JourneyPlayback } from "@vera-ui/maps";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { north, towns, trip, tripStops } from "./data-maps";
import { northeast } from "./data-northeast";

const meta = preview.meta({
  title: "Projects, People and Places/Journey Playback",
  component: JourneyPlayback,
  parameters: { layout: "padded" },
});

/**
 * A morning on the road. Press Play, pull the flag along the ruler, or press a stop to go there.
 * The bars are the speed, and a red line before a stop shows how much later than planned it came.
 */
export const Trip = meta.story({
  render: () => (
    <JourneyPlayback
      label="UTT-6173 to Portland"
      points={trip}
      stops={tripStops}
      names={towns}
      land={northeast}
      timeZone="America/New_York"
      defaultTime="2026-12-23T09:30:00-05:00"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = await canvas.findByRole("slider", { name: "Time on the Trip" });
    await expect(slider).toHaveAttribute(
      "aria-valuetext",
      expect.stringMatching(/^9:30 AM, Worcester Weighbridge to Portsmouth Clinic/),
    );
    // No time breaks into two lines, and no time on the ruler touches the next one.
    for (const time of canvas.getAllByText(/^\d+:\d\d [AP]M$/))
      await expect(time.getClientRects()).toHaveLength(1);
    const marks = [...canvasElement.querySelectorAll(".border-schedule-notch")]
      .filter((mark) => mark.textContent)
      .map((mark) => mark.getBoundingClientRect());
    for (const [i, mark] of marks.entries())
      await expect(mark.right).toBeLessThan(marks[i + 1]?.left ?? Number.POSITIVE_INFINITY);
    await userEvent.click(canvas.getByRole("button", { name: /10:21 AM\s*Portsmouth Clinic/ }));
    await waitFor(() =>
      expect(slider).toHaveAttribute("aria-valuetext", "10:21 AM, At Portsmouth Clinic, standing"),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Play" }));
    await waitFor(
      () =>
        expect(slider).not.toHaveAttribute(
          "aria-valuetext",
          "10:21 AM, At Portsmouth Clinic, standing",
        ),
      // WebKit on GitHub plays slowly at first.
      { timeout: 5000 },
    );
    const pause = canvas.queryByRole("button", { name: "Pause" });
    if (pause) await userEvent.click(pause);
    await fireEvent.change(slider, {
      target: { value: String(new Date("2026-12-23T09:30:00-05:00").getTime() / 60_000) },
    });
    await userEvent.hover(slider);
    await settled();
  },
});

/** With the planned way beside the driven one, and a speed limit. */
export const PlannedAndDriven = meta.story({
  name: "Planned and Driven",
  render: () => (
    <JourneyPlayback
      label="MHA-9422 to Portsmouth"
      points={trip.slice(33, 90)}
      stops={tripStops.slice(2, 4)}
      planned={north
        .slice(8, 20)
        .map(([lng, lat], i) => [lng + Math.sin(i / 3.5) * 0.12, lat] as const)}
      speedLimit={80}
      names={towns}
      land={northeast}
      timeZone="America/New_York"
      defaultTime="2026-12-23T09:10:00-05:00"
    />
  ),
});
