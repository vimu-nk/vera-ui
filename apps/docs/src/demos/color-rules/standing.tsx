import {
  DataTable,
  HighlightKey,
  type HighlightRule,
  TableFooter,
  useDataTable,
} from "@vera-ui/react";
import { columns, type Invoice, invoices } from "../invoices";

const some = invoices.slice(0, 7);
const rules: HighlightRule<Invoice>[] = [
  {
    label: "Highest 2",
    tone: "green",
    column: "amount",
    when: { column: "amount", stands: "highest", count: 2 },
  },
  {
    label: "Same Customer Again",
    tone: "purple",
    column: "customer",
    when: { column: "customer", stands: "repeated" },
  },
];

export default function Example() {
  const table = useDataTable({ rows: some, columns, highlights: rules, paging: "none" });
  return (
    <DataTable
      table={table}
      label="Invoices"
      footer={
        <TableFooter>
          <HighlightKey />
        </TableFooter>
      }
    />
  );
}
