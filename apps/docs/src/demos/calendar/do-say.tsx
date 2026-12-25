import { Calendar } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-col gap-2">
      <Calendar mode="single" defaultMonth={new Date(2027, 0)} disabled={{ dayOfWeek: [2] }} />
      <p className="type-helper-01 text-text-secondary">The garage is closed on Tuesdays.</p>
    </div>
  );
}
