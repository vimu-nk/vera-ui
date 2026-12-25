import { DataTable, type DataTableColumn, useDataTable } from "@vera-ui/react";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Charts and Metrics/Table Cells",
  parameters: { layout: "padded" },
});

interface Branch {
  id: string;
  name: string;
  sales: number[];
  change: number;
  late: number;
  staff: number;
  seats: number;
}
const rows: Branch[] = [
  ["New York", [31, 34, 33, 38, 41, 44, 47, 52], 0.106, -0.12, 118, 124],
  ["Albany", [28, 27, 29, 26, 25, 27, 24, 23], -0.042, 0.31, 61, 80],
  ["Baltimore", [18, 19, 18, 21, 20, 22, 24, 24], 0, 0.04, 40, 42],
  ["Portland", [9, 11, 12, 12, 15, 17, 16, 19], 0.188, -0.4, 22, 48],
  ["Yonkers", [22, 21, 23, 22, 24, 23, 25, 26], 0.04, 0, 55, 56],
].map(([name, sales, change, late, staff, seats]) => ({
  id: String(name),
  name: String(name),
  sales: (sales as number[]).map((each) => each * 1_000_000),
  change: change as number,
  late: late as number,
  staff: staff as number,
  seats: seats as number,
}));

const columns: DataTableColumn<Branch>[] = [
  { id: "name", header: "Branch" },
  {
    id: "sales",
    header: "Sales",
    type: "money",
    format: { compact: true },
    value: (row) => row.sales.at(-1),
    history: (row) => row.sales,
  },
  { id: "change", header: "Change", type: "percent", trend: "up" },
  { id: "late", header: "Late Payments", type: "percent", trend: "down" },
  {
    id: "staff",
    header: "Desks Taken",
    type: "number",
    meter: {
      max: (row) => row.seats,
      limits: (row) => [{ from: row.seats * 0.95, tone: "warning", label: "Nearly Full" }],
    },
  },
];

function Branches() {
  const table = useDataTable({
    rows,
    columns,
    noun: ["branch", "branches"],
    paging: "none",
  });
  return <DataTable table={table} label="Branches" />;
}

export const Default = meta.story({
  name: "Sparkline, Trend and Meter",
  render: () => <Branches />,
});
