import { ProcessDiagram } from "@vera-ui/react";

export default function Example() {
  return (
    <ProcessDiagram
      label="How We Hire"
      steps={[
        { id: "need", title: "Position Opened", kind: "start", lane: "Manager" },
        { id: "advert", title: "Advertise", lane: "HR" },
        { id: "interview", title: "Interview", lane: "Manager" },
        { id: "fit", title: "Right Person?", kind: "decision", lane: "Manager" },
        { id: "offer", title: "Send Offer", kind: "end", lane: "HR" },
      ]}
      links={[
        { from: "need", to: "advert" },
        { from: "advert", to: "interview" },
        { from: "interview", to: "fit" },
        { from: "fit", to: "offer", label: "Yes" },
        { from: "fit", to: "interview", label: "No" },
      ]}
    />
  );
}
