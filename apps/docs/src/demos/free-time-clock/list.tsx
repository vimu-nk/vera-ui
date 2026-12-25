import { FreeTimeClock } from "@vera-ui/shipping";
import { containerNumber, demurrage } from "../voyage";

const days = ["2026-12-15", "2026-12-19", "2026-12-23", "2027-01-03"];

export default function Example() {
  return (
    <ul className="m-0 flex w-96 max-w-full list-none flex-col divide-y divide-border-subtle-01 p-0">
      {days.map((today, i) => (
        <li
          key={today}
          className="flex items-center justify-between gap-6 py-3 type-body-compact-01 text-text-primary"
        >
          {containerNumber(482910 + i)}
          <FreeTimeClock {...demurrage} today={today} size="sm" className="w-40" />
        </li>
      ))}
    </ul>
  );
}
