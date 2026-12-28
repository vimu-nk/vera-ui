import { ChartFrame, ScatterChart } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { students } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Scatter Chart",
  component: ScatterChart,
  parameters: { layout: "padded" },
  // The fields depend on your own rows, which a generic component cannot know here.
  args: { data: [], x: {} as never, y: {} as never, name: "name" as never },
});

const x = { key: "hours", name: "Study Hours a Week" } as const;
const y = { key: "score", name: "Final Score" } as const;

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Study Hours and Final Scores">
      <ScatterChart data={students} x={x} y={y} name="name" group="stream" fit />
    </ChartFrame>
  ),
});

export const Quarters = meta.story({
  render: () => (
    <ChartFrame title="Who Needs Help">
      <ScatterChart
        data={students}
        x={x}
        y={y}
        name="name"
        quarters={{
          x: 10,
          y: 60,
          names: ["Quick Learners", "Doing Well", "At Risk", "Working Hard, Needs Help"],
        }}
      />
    </ChartFrame>
  ),
});

export const Bubbles = meta.story({
  render: () => (
    <ChartFrame title="Study Hours, Scores and Lessons Attended">
      <ScatterChart
        data={students.slice(0, 20)}
        x={x}
        y={y}
        size={{ key: "lessons", name: "Lessons" }}
        name="name"
      />
    </ChartFrame>
  ),
});

/** Both scales end where the scores do, and not above the best student. */
export const UpToAHundred = meta.story({
  render: () => (
    <ScatterChart
      label="Two Tests"
      data={[
        { student: "Neil Parker", first: 62, second: 71 },
        { student: "Diana Foster", first: 97, second: 88 },
        { student: "Tom Beckett", first: 45, second: 52 },
      ]}
      name="student"
      x={{ key: "first", name: "First Test", fromZero: true, max: 100 }}
      y={{ key: "second", name: "Second Test", fromZero: true, max: 90 }}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("100")).toHaveLength(1);
    await expect(canvas.queryByText("120")).toBeNull();
  },
});
