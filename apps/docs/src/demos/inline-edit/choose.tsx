import { InlineEdit } from "@vera-ui/react";
import { useState } from "react";

const NAMES = { transport: "Transport", finance: "Finance", warehouse: "Warehouse" };

export default function Example() {
  const [department, setDepartment] = useState<keyof typeof NAMES>("transport");
  return (
    <InlineEdit
      label="Department"
      value={department}
      onSave={setDepartment}
      display={(value) => NAMES[value]}
      options={[
        { value: "transport", label: "Transport" },
        { value: "finance", label: "Finance" },
        { value: "warehouse", label: "Warehouse" },
      ]}
    />
  );
}
