import { ActivityFeed, ChangeList } from "@vera-ui/react";

const now = Date.UTC(2026, 11, 23, 14, 30);
const minute = 60_000;

export default function Example() {
  return (
    <ActivityFeed
      label="Invoice 2087 Activity"
      className="w-[30rem] max-w-full"
      now={now}
      lastSeen={now - 90 * minute}
      items={[
        {
          id: "1",
          actor: { name: "Nicole Parker" },
          action: "approved the invoice",
          date: now - 12 * minute,
        },
        {
          id: "2",
          actor: { name: "Arthur Reed" },
          action: "changed the amount",
          date: now - 48 * minute,
          children: (
            <ChangeList changes={[{ label: "Total", before: "$1,348.00", after: "$1,438.00" }]} />
          ),
        },
        {
          id: "3",
          actor: { name: "Mail Import" },
          automatic: true,
          action: "created the invoice from an email",
          date: now - 26 * 60 * minute,
        },
      ]}
    />
  );
}
