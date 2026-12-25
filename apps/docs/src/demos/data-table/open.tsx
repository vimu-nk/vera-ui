import { DataTable, Drawer, DrawerContent, KeyValueList, useDataTable } from "@vera-ui/react";
import { useState } from "react";
import { columns, type Invoice, invoices } from "../invoices";

const some = invoices.slice(0, 5);

export default function Example() {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [open, setOpen] = useState(false);
  const table = useDataTable({ rows: some, columns, paging: "none" });
  return (
    <>
      <DataTable
        table={table}
        label="Invoices"
        currentRow={invoice?.id}
        onOpenRow={(row) => {
          setInvoice(row);
          setOpen(true);
        }}
      />
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent title={invoice?.id ?? "Invoice"} description={invoice?.customer}>
          <KeyValueList
            items={[
              { label: "City", value: invoice?.city },
              { label: "Owner", value: invoice?.owner },
              { label: "Note", value: invoice?.note || null },
            ]}
          />
        </DrawerContent>
      </Drawer>
    </>
  );
}
