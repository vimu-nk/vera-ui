import { Flag } from "@phosphor-icons/react";
import { SelectPanel } from "@vera-ui/react";

export default function Example() {
  return (
    <SelectPanel
      label="Labels"
      icon={Flag}
      items={[
        { value: "urgent", label: "Urgent" },
        { value: "export", label: "Export" },
        { value: "first", label: "First Order" },
        { value: "fragile", label: "Fragile" },
      ]}
      defaultValue={["export"]}
    />
  );
}
