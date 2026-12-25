import { ActivityFeed, ChangeList } from "@vera-ui/react";

const now = Date.UTC(2026, 11, 23, 14, 30);
const minute = 60_000;

export default function Example() {
  return (
    <ActivityFeed
      label="Diana Holt, Activity"
      className="w-[30rem] max-w-full"
      now={now}
      items={[
        {
          id: "1",
          actor: { name: "Arthur Reed" },
          action: "changed the pay",
          date: now - 48 * minute,
          children: (
            <ChangeList changes={[{ label: "Salary", before: "$31,200", after: "$34,800" }]} />
          ),
        },
        {
          id: "2",
          actor: { name: "Holiday Calendar" },
          automatic: true,
          action: "added 25 days for 2027",
          date: now - 26 * 60 * minute,
        },
      ]}
    />
  );
}
