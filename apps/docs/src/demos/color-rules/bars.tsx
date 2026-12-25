import {
  DataTable,
  type DataTableColumn,
  HighlightKey,
  type HighlightRule,
  TableFooter,
  useDataTable,
} from "@vera-ui/react";

interface Branch {
  id: string;
  city: string;
  sales: number;
  profit: number;
  hours: number;
}

const branches: Branch[] = [
  { id: "1", city: "Albany", sales: 184000, profit: 21000, hours: 412 },
  { id: "2", city: "Raleigh", sales: 142000, profit: -8000, hours: 388 },
  { id: "3", city: "Providence", sales: 96000, profit: 12000, hours: 205 },
  { id: "4", city: "Cleveland", sales: 128000, profit: 4000, hours: 340 },
];
const columns: DataTableColumn<Branch>[] = [
  { id: "city", header: "Branch" },
  { id: "sales", header: "Sales", type: "money", format: { decimals: 0 } },
  { id: "profit", header: "Profit or Loss", type: "money", format: { decimals: 0 } },
  { id: "hours", header: "Hours Worked", type: "number" },
];
const rules: HighlightRule<Branch>[] = [
  { label: "Sales", show: "bars", column: "sales", tone: "blue" },
  { label: "Profit or Loss", show: "bars", column: "profit", tone: "green" },
  { label: "Hours, Few to Many", show: "shade", column: "hours", tone: "purple" },
];

export default function Example() {
  const table = useDataTable({
    rows: branches,
    columns,
    highlights: rules,
    noun: ["branch", "branches"],
    paging: "none",
  });
  return (
    <DataTable
      table={table}
      label="Branches"
      footer={
        <TableFooter>
          <HighlightKey />
        </TableFooter>
      }
    />
  );
}
