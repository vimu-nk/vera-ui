import { FileText } from "@phosphor-icons/react";
import { ItemList } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [chosen, setChosen] = useState<string[]>(["a"]);
  return (
    <ItemList
      label="Documents to Send"
      className="w-80"
      selection="multiple"
      selected={chosen}
      onSelectedChange={setChosen}
      items={[
        { id: "a", title: "Contract", icon: FileText },
        { id: "b", title: "Staff Handbook", icon: FileText },
        { id: "c", title: "Parking Permit", icon: FileText },
      ]}
    />
  );
}
