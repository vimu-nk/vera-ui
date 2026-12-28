import { ChartFrame, Histogram } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { scores } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Histogram",
  component: Histogram,
  parameters: { layout: "padded" },
  args: { values: scores },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Math Scores" footer="256 students, December 2026">
      <Histogram
        values={scores}
        step={10}
        noun={["student", "students"]}
        splitAt={40}
        splitNames={["Did Not Pass", "Passed"]}
        lines={[{ at: 40, label: "Passing Score" }]}
      />
    </ChartFrame>
  ),
});

export const Plain = meta.story({
  render: () => (
    <ChartFrame title="Math Scores">
      <Histogram values={scores} noun={["student", "students"]} />
    </ChartFrame>
  ),
});

/** Nobody can have more than 100, so a full score belongs to the last range. */
export const UpToAHundred = meta.story({
  render: () => <Histogram label="Scores" values={[55, 72, 100]} step={10} max={100} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("rowheader", { name: "90 to 100" })).toBeInTheDocument();
    await expect(canvas.queryByRole("rowheader", { name: "100 to 110" })).toBeNull();
  },
});
