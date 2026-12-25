import { ItemList, ScrollArea } from "@vera-ui/react";
import { invoices } from "../invoices";

export default function Example() {
  return (
    <ScrollArea
      label="Late Invoices"
      maxHeight={220}
      className="w-80 max-w-full rounded-container border border-border-subtle-01 bg-layer-01"
    >
      <ItemList
        label="Late Invoices"
        items={invoices.slice(0, 12).map((each) => ({
          id: each.id,
          title: each.customer,
          description: each.id,
        }))}
      />
    </ScrollArea>
  );
}
