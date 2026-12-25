import { ChartFrame, DivergingBar } from "@vera-ui/react";
import preview from "../../.storybook/preview";
import { answers, money, overBudget, surveys } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Diverging Bar",
  component: DivergingBar,
  parameters: { layout: "padded" },
  args: { items: overBudget },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Spending Against Budget" className="max-w-3xl">
      <DivergingBar
        items={overBudget}
        sides={["Under Budget", "Over Budget"]}
        goodWhen="below"
        sort="highest"
        format={money}
      />
    </ChartFrame>
  ),
});

export const Survey = meta.story({
  render: () => (
    <ChartFrame title="What Our People Say" footer="612 answers, November 2026">
      <DivergingBar items={surveys} answers={answers} />
    </ChartFrame>
  ),
});
