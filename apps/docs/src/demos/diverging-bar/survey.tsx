import { ChartFrame, type DivergingAnswer, DivergingBar } from "@vera-ui/react";

const answers: DivergingAnswer[] = [
  { key: "no2", name: "Strongly Disagree", side: "below" },
  { key: "no1", name: "Disagree", side: "below" },
  { key: "so", name: "Neither", side: "middle" },
  { key: "yes1", name: "Agree", side: "above" },
  { key: "yes2", name: "Strongly Agree", side: "above" },
];

export default function Example() {
  return (
    <ChartFrame title="What Our People Say" footer="612 answers, November 2026">
      <DivergingBar
        answers={answers}
        items={[
          {
            label: "I Know What Is Expected of Me",
            values: { no2: 3, no1: 7, so: 12, yes1: 48, yes2: 30 },
          },
          {
            label: "My Manager Helps Me Grow",
            values: { no2: 6, no1: 14, so: 20, yes1: 38, yes2: 22 },
          },
          {
            label: "I Have the Tools I Need",
            values: { no2: 12, no1: 26, so: 18, yes1: 31, yes2: 13 },
          },
        ]}
      />
    </ChartFrame>
  );
}
