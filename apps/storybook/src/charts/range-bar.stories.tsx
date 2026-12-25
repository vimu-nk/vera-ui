import { ChartFrame, RangeBar } from "@vera-ui/react";
import preview from "../../.storybook/preview";
import { USD } from "./data";
import { payBands } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Range Bar",
  component: RangeBar,
  parameters: { layout: "padded" },
  args: { items: payBands },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Pay by Grade" className="max-w-3xl">
      <RangeBar
        items={payBands}
        format={USD}
        fromLabel="Lowest"
        toLabel="Highest"
        markLabel="Average Now"
      />
    </ChartFrame>
  ),
});

export const Days = meta.story({
  name: "Over Days",
  render: () => (
    <ChartFrame title="Exam Season" className="max-w-3xl">
      <RangeBar
        items={[
          { label: "Enrollment", from: "2027-01-04", to: "2027-01-22" },
          { label: "Written Exams", from: "2027-02-01", to: "2027-02-19" },
          { label: "Practicals", from: "2027-02-15", to: "2027-03-05" },
          { label: "Marking", from: "2027-02-22", to: "2027-03-26" },
        ]}
      />
    </ChartFrame>
  ),
});
