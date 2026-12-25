import {
  DataTable,
  type DataTableColumn,
  ExportMenu,
  TableToolbar,
  useDataTable,
} from "@vera-ui/react";
import { type PayLine, payroll } from "../payroll";

const columns: DataTableColumn<PayLine>[] = [
  { id: "name", header: "Employee" },
  { id: "department", header: "Department" },
  { id: "basic", header: "Basic", type: "money" },
  {
    id: "account",
    header: "Bank Account",
    type: "sensitive",
    value: (row) => `20-11-04 ${row.id}`,
  },
];

export default function Example() {
  const table = useDataTable({
    rows: payroll,
    columns,
    noun: ["person", "people"],
    paging: "none",
    selectable: true,
  });
  return (
    <DataTable
      table={table}
      label="December Payroll"
      toolbar={
        <TableToolbar searchPlaceholder="Search People">
          <ExportMenu fileName="payroll" />
        </TableToolbar>
      }
    />
  );
}
