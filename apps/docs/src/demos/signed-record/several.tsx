import { SignedRecord, type SignRecord } from "@vera-ui/signature";
import { inkOf } from "../ink";

const statement = "I have read the new travel policy.";
const records: SignRecord[] = [
  { signature: inkOf(), name: "Roger Shaw", signedAt: "2026-12-23T09:42:00-05:00", statement },
  {
    signature: { kind: "typed", name: "Nicole Parker" },
    name: "Nicole Parker",
    signedAt: "2026-12-22T11:05:00-05:00",
    statement,
  },
  {
    name: "Kevin Foster",
    signedAt: "2026-12-21T06:30:00-05:00",
    statement,
    declined: true,
    reason: "The limit for hotels in New York is too low.",
  },
];

export default function Example() {
  return (
    <ul className="m-0 flex w-[36rem] max-w-full list-none flex-col divide-y divide-border-subtle-01 rounded-container border border-border-subtle-01 bg-layer-01 p-0">
      {records.map((record) => (
        <li key={record.name} className="px-4 py-3">
          <SignedRecord record={record} variant="compact" timeZone="America/New_York" />
        </li>
      ))}
    </ul>
  );
}
