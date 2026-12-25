import { Button, DataTable, EmptyState, useDataTable } from "@vera-ui/react";
import { columns, type Invoice } from "../invoices";

const none: Invoice[] = [];

export default function Example() {
  const table = useDataTable({ rows: none, columns });
  return (
    <DataTable
      table={table}
      label="Invoices"
      empty={
        <EmptyState title="No Invoices Yet" actions={<Button>New Invoice</Button>}>
          Send the first one, and you will see here who has paid.
        </EmptyState>
      }
    />
  );
}
