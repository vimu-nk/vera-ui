import { KeyValueList, RelativeTime } from "@vera-ui/react";

const now = Date.UTC(2026, 11, 23, 14, 30);
const scan = now - 26 * 3_600_000;

export default function Example() {
  return (
    <KeyValueList
      layout="beside"
      className="w-80"
      items={[
        { label: "Auto", value: <RelativeTime date={scan} now={now} /> },
        { label: "Relative", value: <RelativeTime date={scan} now={now} format="relative" /> },
        { label: "Time", value: <RelativeTime date={scan} now={now} format="time" /> },
        { label: "Exact", value: <RelativeTime date={scan} now={now} format="exact" /> },
      ]}
    />
  );
}
