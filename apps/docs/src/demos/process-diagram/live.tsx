import { ProcessDiagram } from "@vera-ui/react";
import { day } from "../planning";

export default function Example() {
  return (
    <ProcessDiagram
      label="Purchase Request 2041"
      steps={[
        { id: "start", title: "Request Sent", kind: "start" },
        { id: "manager", title: "Manager Approves" },
        { id: "budget", title: "Over $1,000?", kind: "decision" },
        { id: "finance", title: "Finance Approves" },
        { id: "order", title: "Order Placed", kind: "end" },
      ]}
      links={[
        { from: "start", to: "manager" },
        { from: "manager", to: "budget" },
        { from: "budget", to: "order", label: "No" },
        { from: "budget", to: "finance", label: "Yes" },
        { from: "finance", to: "order" },
      ]}
      trail={[
        { step: "start", by: "Kevin Mason", at: day(-6) },
        { step: "manager", by: "Tom Beckett", at: day(-5), comment: "Needed before the audit." },
        { step: "budget", at: day(-5) },
      ]}
      current="finance"
      since={day(-5)}
    />
  );
}
