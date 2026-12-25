import { Money } from "@phosphor-icons/react";
import { NotificationPanel } from "@vera-ui/react";
import { useState } from "react";

const now = Date.UTC(2026, 11, 23, 9);

export default function Example() {
  const [outcome, setOutcome] = useState<string>();
  const [read, setRead] = useState<readonly string[]>([]);
  return (
    <div className="w-96 max-w-full">
      <NotificationPanel
        now={now}
        onReadChange={(ids, isRead) =>
          setRead(isRead ? [...read, ...ids] : read.filter((id) => !ids.includes(id)))
        }
        items={[
          {
            id: "1",
            title: "Diana Holt asked for 3 days of leave",
            description: "December 28 to 30. Nobody else is away.",
            date: now - 20 * 60_000,
            unread: !outcome && !read.includes("1"),
            actor: { name: "Diana Holt" },
            outcome,
            actions: [
              { label: "Approve", primary: true, onClick: () => setOutcome("Approved") },
              { label: "Decline", onClick: () => setOutcome("Declined") },
            ],
          },
          {
            id: "2",
            title: "Tom Beckett and 4 others commented on Order 4471",
            date: now - 90 * 60_000,
            unread: !read.includes("2"),
            actor: { name: "Tom Beckett" },
          },
          {
            id: "3",
            title: "The November payroll is closed",
            date: now - 26 * 3_600_000,
            icon: Money,
          },
        ]}
      />
    </div>
  );
}
