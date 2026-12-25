import {
  DataTable,
  type DataTableColumn,
  HighlightKey,
  type HighlightRule,
  TableFooter,
  useDataTable,
} from "@vera-ui/react";

interface Part {
  id: string;
  name: string;
  stock: number;
  reorder: number;
  checked: string;
}

const parts: Part[] = [
  { id: "BR-114", name: "Brake Pads", stock: 0, reorder: 12, checked: "2026-12-01" },
  { id: "OF-220", name: "Oil Filters", stock: 8, reorder: 20, checked: "2026-12-09" },
  { id: "WB-031", name: "Wiper Blades", stock: 46, reorder: 15, checked: "2026-11-24" },
  { id: "TY-508", name: "Winter Tires", stock: 24, reorder: 16, checked: "2026-12-15" },
];
const columns: DataTableColumn<Part>[] = [
  { id: "name", header: "Part" },
  { id: "id", header: "Number" },
  { id: "stock", header: "In Stock", type: "number" },
  { id: "checked", header: "Last Counted", type: "date" },
];
const rules: HighlightRule<Part>[] = [
  { label: "Out of Stock", tone: "danger", when: (part) => part.stock === 0 },
  {
    label: "Reorder Soon",
    tone: "warning",
    column: "stock",
    when: (part) => part.stock > 0 && part.stock < part.reorder,
  },
];

export default function Example() {
  const table = useDataTable({
    rows: parts,
    columns,
    highlights: rules,
    noun: ["part", "parts"],
    paging: "none",
  });
  return (
    <DataTable
      table={table}
      label="Workshop Stock"
      footer={
        <TableFooter>
          <HighlightKey />
        </TableFooter>
      }
    />
  );
}
