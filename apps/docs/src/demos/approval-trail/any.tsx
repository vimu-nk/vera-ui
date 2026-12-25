import { ApprovalTrail } from "@vera-ui/react";

export default function Example() {
  return (
    <ApprovalTrail
      label="Order Approval"
      className="w-96 max-w-full"
      now={Date.UTC(2026, 11, 23, 14, 30)}
      stages={[
        {
          id: "board",
          title: "Management",
          needs: "any",
          since: Date.UTC(2026, 11, 22, 9),
          people: [{ name: "Grace Oakley" }, { name: "Martin Gardner" }],
        },
      ]}
    />
  );
}
