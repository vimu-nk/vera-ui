import { Scorecard } from "@vera-ui/react";
import { SHORT } from "../business";

export default function Example() {
  return (
    <Scorecard
      label="Company Scorecard, December"
      comparison="on November"
      historyLabel="Last 8 Months"
      groups={[
        {
          label: "Customers",
          measures: [
            {
              label: "On-Time Delivery",
              actual: 0.941,
              target: 0.95,
              format: { type: "percent", decimals: 1 },
              change: 0.012,
              history: [0.92, 0.91, 0.92, 0.93, 0.94, 0.93, 0.93, 0.941],
              note: "Diana Shaw",
            },
            {
              label: "Complaints per 1,000 Orders",
              actual: 3.1,
              target: 4,
              goal: "limit",
              change: -0.18,
              history: [4.4, 4.6, 4.1, 4, 3.9, 3.6, 3.8, 3.1],
              note: "Roger Foster",
            },
          ],
        },
        {
          label: "Money",
          measures: [
            {
              label: "Sales",
              actual: 560_000,
              target: 540_000,
              format: SHORT,
              change: 0.14,
              history: [420_000, 400_000, 470_000, 450_000, 510_000, 490_000, 491_000, 560_000],
              note: "Karen Parker",
            },
            {
              label: "Fuel Cost",
              actual: 16_400,
              target: 14_000,
              goal: "limit",
              format: SHORT,
              change: 0.09,
              history: [13_900, 14_200, 14_100, 14_600, 15_200, 15_000, 15_100, 16_400],
              note: "Kevin Bennett",
            },
          ],
        },
      ]}
    />
  );
}
