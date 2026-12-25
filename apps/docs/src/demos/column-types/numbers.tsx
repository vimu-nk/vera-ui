import { DataTable, type DataTableColumn, useDataTable } from "@vera-ui/react";

interface Depot {
  id: string;
  name: string;
  orders: number;
  week: number[];
  full: number;
  late: number;
}

const depots: Depot[] = [
  { id: "1", name: "Albany", orders: 412, week: [380, 402, 395, 420, 412], full: 72, late: -0.031 },
  { id: "2", name: "Raleigh", orders: 288, week: [310, 305, 298, 290, 288], full: 94, late: 0.018 },
  { id: "3", name: "Providence", orders: 97, week: [80, 84, 91, 95, 97], full: 41, late: 0 },
];
const columns: DataTableColumn<Depot>[] = [
  { id: "name", header: "Depot" },
  { id: "orders", header: "Orders", type: "number", history: (row) => row.week },
  {
    id: "full",
    header: "Space Used",
    type: "number",
    meter: { max: 100, limits: [{ from: 90, tone: "warning", label: "Nearly full" }] },
  },
  { id: "late", header: "Late Orders", type: "percent", trend: "down" },
];

export default function Example() {
  const table = useDataTable({ rows: depots, columns, paging: "none" });
  return <DataTable table={table} label="Depots" />;
}
