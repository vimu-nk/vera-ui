import { KeyValueList, type PeriodChoice, PeriodPicker } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [choice, setChoice] = useState<PeriodChoice | null>(null);
  return (
    <div className="flex w-[28rem] max-w-full flex-col items-start gap-4">
      <PeriodPicker today="2026-12-22" defaultValue="last-month" onValueChange={setChoice} />
      <KeyValueList
        items={[
          { label: "From", value: choice?.from ?? "Choose a period" },
          { label: "To", value: choice?.to },
          {
            label: "Compared With",
            value: choice?.compared && `${choice.compared.from} to ${choice.compared.to}`,
          },
        ]}
      />
    </div>
  );
}
