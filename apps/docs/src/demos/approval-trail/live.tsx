import { ApprovalTrail, Button, ButtonGroup } from "@vera-ui/react";
import { useState } from "react";

const now = Date.UTC(2026, 11, 23, 14, 30);
const hour = 3_600_000;

export default function Example() {
  const [decision, setDecision] = useState<"waiting" | "approved">("waiting");
  return (
    <ApprovalTrail
      label="Expense Approval"
      className="w-96 max-w-full"
      now={now}
      onRemind={() => undefined}
      actions={
        <ButtonGroup>
          <Button size="sm" onClick={() => setDecision("approved")}>
            Approve
          </Button>
          <Button size="sm" variant="secondary">
            Decline
          </Button>
        </ButtonGroup>
      }
      stages={[
        {
          id: "manager",
          title: "Line Manager",
          people: [{ name: "Tom Beckett", decision: "approved", date: now - 20 * hour }],
        },
        {
          id: "finance",
          title: "Finance",
          since: now - 20 * hour,
          people: [
            {
              name: "Arthur Reed",
              description: "Accountant",
              decision,
              date: decision === "approved" ? now : undefined,
            },
          ],
        },
      ]}
    />
  );
}
