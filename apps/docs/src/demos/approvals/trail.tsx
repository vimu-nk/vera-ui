import { ApprovalTrail } from "@vera-ui/react";

const now = Date.UTC(2026, 11, 23, 14, 30);
const day = 86_400_000;

export default function Example() {
  return (
    <ApprovalTrail
      label="Purchase Approval"
      className="w-96 max-w-full"
      now={now}
      onRemind={() => undefined}
      stages={[
        {
          id: "manager",
          title: "Line Manager",
          people: [
            {
              name: "Kevin Mason",
              onBehalfOf: "Tom Beckett",
              decision: "approved",
              date: now - 3 * day,
            },
          ],
        },
        {
          id: "finance",
          title: "Finance",
          since: now - 3 * day,
          people: [{ name: "Grace Oakley", description: "Head of Finance" }],
        },
      ]}
    />
  );
}
