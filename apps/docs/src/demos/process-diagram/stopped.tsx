import { ProcessDiagram } from "@vera-ui/react";
import { day } from "../planning";

export default function Example() {
  return (
    <ProcessDiagram
      label="Purchase Request 2038"
      steps={[
        { id: "start", title: "Request Sent", kind: "start" },
        { id: "manager", title: "Manager Approves" },
        { id: "finance", title: "Finance Approves" },
        { id: "order", title: "Order Placed", kind: "end" },
      ]}
      links={[
        { from: "start", to: "manager" },
        { from: "manager", to: "finance" },
        { from: "finance", to: "order" },
      ]}
      trail={[
        { step: "start", by: "Diana Holt", at: day(-9) },
        { step: "manager", by: "Isabel Shaw", at: day(-8) },
      ]}
      stopped={{ step: "manager", reason: "Buy it next year. The budget is used up." }}
    />
  );
}
