import { NotificationPanel } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [outcome, setOutcome] = useState<string>();
  return (
    <div className="w-96 max-w-full">
      <NotificationPanel
        hideTitle
        now={Date.UTC(2026, 11, 23, 9)}
        onReadChange={() => undefined}
        items={[
          {
            id: "1",
            title: "Diana Shaw asked for 3 days of leave",
            description: "December 28 to 30. Nobody else is away.",
            date: Date.UTC(2026, 11, 23, 8, 40),
            unread: !outcome,
            actor: { name: "Diana Shaw" },
            outcome,
            actions: [
              { label: "Approve", primary: true, onClick: () => setOutcome("Approved") },
              { label: "Decline", onClick: () => setOutcome("Declined") },
            ],
          },
        ]}
      />
    </div>
  );
}
