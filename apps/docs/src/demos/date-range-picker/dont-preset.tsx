import { DatePicker } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <DatePicker aria-label="From" className="w-40" />
      <DatePicker aria-label="To" className="w-40" />
    </div>
  );
}
