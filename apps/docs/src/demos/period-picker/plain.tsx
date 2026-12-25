import { PeriodPicker } from "@vera-ui/react";

export default function Example() {
  return <PeriodPicker today="2026-12-22" compare={false} defaultValue="last-30-days" size="sm" />;
}
