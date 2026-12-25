import { ChartFrame, ControlChart } from "@vera-ui/react";
import { answerTimes } from "../business";

export default function Example() {
  return (
    <ChartFrame title="Minutes to Answer a Call">
      <ControlChart
        data={answerTimes}
        x="week"
        value="minutes"
        name="Minutes"
        baseline={18}
        format={{ type: "unit", unit: "minute", decimals: 1 }}
      />
    </ChartFrame>
  );
}
