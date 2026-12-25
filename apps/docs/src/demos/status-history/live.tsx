import { type HistoryEntry, StatusHistory } from "@vera-ui/react";

const nights: HistoryEntry[] = Array.from({ length: 60 }, (_, i) => {
  const label = `Night ${i + 1}`;
  if (i === 27) return { label, tone: "danger", text: "Bank link down for 3 hours" };
  if ([11, 34, 52].includes(i)) return { label, tone: "warning", text: "Late by 20 minutes" };
  return { label, tone: "success", text: "On time" };
});

export default function Example() {
  return <StatusHistory label="Pay Stub Emails" entries={nights} summary="93.3% on time" />;
}
