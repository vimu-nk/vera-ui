import {
  Button,
  ItemList,
  KeyValueList,
  Page,
  PageHeader,
  type SplitColumn,
  SplitView,
} from "@vera-ui/react";
import { useState } from "react";
import { invoices } from "../invoices";

export default function Example() {
  const [open, setOpen] = useState(["INV-2042", "customer"]);
  const [id, customer] = open;
  const invoice = invoices.find((each) => each.id === id);
  const columns: SplitColumn[] = [
    {
      id: "list",
      title: "Invoices",
      width: 220,
      content: (
        <ItemList
          label="Invoices"
          items={invoices.slice(0, 12).map((each) => ({
            id: each.id,
            title: each.customer,
            description: each.id,
            selected: each.id === id,
            onClick: () => setOpen([each.id]),
          }))}
        />
      ),
    },
  ];
  if (invoice)
    columns.push({
      id: "invoice",
      title: invoice.id,
      padding: "md",
      width: 240,
      minWidth: 200,
      content: (
        <div className="grid justify-items-start gap-4">
          <KeyValueList items={[{ label: "Due Date", value: invoice.due }]} />
          <Button size="sm" variant="secondary" onClick={() => setOpen([invoice.id, "customer"])}>
            Open Customer
          </Button>
        </div>
      ),
    });
  if (invoice && customer)
    columns.push({
      id: "customer",
      title: invoice.customer,
      padding: "md",
      minWidth: 200,
      content: <KeyValueList items={[{ label: "City", value: invoice.city }]} />,
    });
  return (
    <Page fill header={<PageHeader title="Invoices" />}>
      <SplitView
        columns={columns}
        onClose={(column) => setOpen(column === "invoice" ? [] : open.slice(0, 1))}
      />
    </Page>
  );
}
