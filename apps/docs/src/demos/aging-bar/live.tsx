import { AgingBar } from "@vera-ui/react";
import { MONEY } from "../business";

export default function Example() {
  return (
    <AgingBar
      label="Unpaid Invoices by Age"
      steps={[
        { label: "Not Due", value: 48_200, count: 61 },
        { label: "1 to 30 Days", value: 21_450, count: 28 },
        { label: "31 to 60 Days", value: 9_870, count: 14 },
        { label: "61 to 90 Days", value: 4_120, count: 6 },
        { label: "Over 90 Days", value: 9_160, count: 5 },
      ]}
      format={MONEY}
      unit={["invoice", "invoices"]}
    />
  );
}
