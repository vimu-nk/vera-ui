import {
  DataTable,
  type DataTableColumn,
  GroupBy,
  TableToolbar,
  useDataTable,
} from "@vera-ui/react";
import { type PayLine, payroll } from "../payroll";

const columns: DataTableColumn<PayLine>[] = [
  { id: "name", header: "Employee" },
  { id: "department", header: "Department" },
  { id: "basic", header: "Basic", type: "money", summary: "sum" },
  { id: "overtime", header: "Overtime", type: "money", summary: "sum" },
];

export default function Example() {
  const table = useDataTable({
    rows: payroll,
    columns,
    noun: ["person", "people"],
    paging: "none",
    initialView: { groupBy: ["department"] },
  });
  return (
    <DataTable
      table={table}
      label="December Payroll"
      toolbar={
        <TableToolbar search={false}>
          <GroupBy />
        </TableToolbar>
      }
    />
  );
}
