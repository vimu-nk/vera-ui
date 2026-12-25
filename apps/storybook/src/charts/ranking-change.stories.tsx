import { ChartFrame, RankingChange } from "@vera-ui/react";
import preview from "../../.storybook/preview";
import { branchRanks } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Ranking Change",
  component: RankingChange,
  parameters: { layout: "padded" },
  args: { periods: ["Q1", "Q2", "Q3", "Q4"], items: branchRanks },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Branches by Customer Score" className="max-w-3xl">
      <RankingChange periods={["Q1", "Q2", "Q3", "Q4"]} items={branchRanks} />
    </ChartFrame>
  ),
});
