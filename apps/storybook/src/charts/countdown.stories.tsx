import { Countdown } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Charts and Metrics/Countdown",
  component: Countdown,
  parameters: { layout: "padded" },
  args: { label: "Time Left", due: Date.now() + 86_400_000 },
});

const HOUR = 3_600_000;
const NOW = Date.now();

export const Default = meta.story({
  args: { label: "Time to Resolve", due: NOW + 53.4 * HOUR, from: NOW - 42 * HOUR },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("timer")).toHaveTextContent("2 days and 5 hours left");
  },
});

export const States = meta.story({
  render: () => (
    <div className="grid max-w-4xl gap-x-10 gap-y-8 md:grid-cols-2">
      <Countdown label="Plenty of Time" due={NOW + 53 * HOUR} from={NOW - 42 * HOUR} />
      <Countdown label="Running Short" due={NOW + 0.7 * HOUR} from={NOW - 9 * HOUR} />
      <Countdown label="Too Late" due={NOW - 3.2 * HOUR} from={NOW - 27 * HOUR} />
      <Countdown
        label="Done in Time"
        due={NOW + 5 * HOUR}
        from={NOW - 19 * HOUR}
        doneAt={NOW - 2 * HOUR}
      />
      <Countdown
        label="Paused"
        due={NOW + 20 * HOUR}
        from={NOW - 4 * HOUR}
        paused="waiting for the customer"
        pausedAt={NOW - HOUR}
      />
      <Countdown
        label="With Steps on the Way"
        due={NOW + 30 * HOUR}
        from={NOW - 18 * HOUR}
        stages={[
          { label: "First Reply", by: NOW - 14 * HOUR, done: true },
          { label: "Cause Found", by: NOW - 2.5 * HOUR },
          { label: "Fix Agreed", by: NOW + 9 * HOUR },
        ]}
      />
    </div>
  ),
});
