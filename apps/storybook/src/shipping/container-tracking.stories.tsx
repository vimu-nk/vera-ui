import { ContainerTracking } from "@vera-ui/shipping";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { NOW, tracking } from "./data";

const meta = preview.meta({
  title: "Shipping/Container Tracking",
  component: ContainerTracking,
  parameters: { layout: "padded" },
  args: {
    label: "VERU 482910 6",
    description: "At sea on Vera Horizon. Expected in Savannah on January 7, 14 hours late.",
    steps: tracking,
    now: NOW,
  },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("14 h Late")).toBeVisible();
    // Times are on the clock of the place, and another year is written out.
    await expect(canvas.getByText("Jan 7, 2027, 1:00 PM")).toBeVisible();
    await expect(canvas.getByText("Arrives").closest("li")).toHaveAttribute("aria-current", "step");
  },
});

/** Without a plan nothing is called late. A step nobody has a time for says so. */
export const WithoutAPlan = meta.story({
  name: "Without a Plan",
  args: {
    description: undefined,
    steps: tracking.map(({ planned: _, ...step }, i) => (i > 4 ? { title: step.title } : step)),
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText(/Late$/)).not.toBeInTheDocument();
    await expect(canvas.getByText("No Time Yet")).toBeVisible();
  },
});

export const Arrived = meta.story({
  args: {
    description: "Picked up in Savannah on January 9.",
    now: "2027-01-10T12:00:00Z",
    steps: [
      ...tracking.map((step) => ({ ...step, actual: step.actual ?? step.expected })),
      { title: "Picked Up", place: "Savannah, Gate 1", actual: "2027-01-09T15:30:00Z" },
    ],
  },
});

/** The parent centers what it holds. The part still takes the whole width, it doesn't shrink. */
export const OnPhone = meta.story({
  name: "On a Phone",
  render: (args) => (
    <div className="flex w-[360px] max-w-full justify-center">
      <ContainerTracking {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const part = canvas.getByRole("region", { name: "VERU 482910 6" });
    await expect(part.offsetWidth).toBe(part.parentElement?.offsetWidth);
  },
});
