import { DataGrid, type DataTableColumn, useCellEditing, useDataTable } from "@vera-ui/react";
import { useState } from "react";

interface Item {
  id: string;
  name: string;
  counted: number | null;
}

const items: Item[] = Array.from({ length: 10_000 }, (_, i) => ({
  id: `P-${10_000 + i}`,
  name: ["Brake Pads", "Oil Filter", "Wiper Blade", "Headlight Bulb"][i % 4] ?? "",
  counted: i < 5 ? 12 + i * 3 : null,
}));
const columns: DataTableColumn<Item>[] = [
  { id: "id", header: "Number" },
  { id: "name", header: "Part" },
  { id: "counted", header: "Counted", type: "number", edit: { min: 0 } },
];

export default function Example() {
  const [rows, setRows] = useState(items);
  const editing = useCellEditing<Item>({
    saving: "together",
    onSave: (changes) => {
      const counted = new Map(changes.map((change) => [change.id, change.value as number | null]));
      setRows((now) =>
        now.map((row) =>
          counted.has(row.id) ? { ...row, counted: counted.get(row.id) ?? null } : row,
        ),
      );
    },
  });
  const table = useDataTable({
    rows,
    columns,
    editing,
    noun: ["part", "parts"],
    paging: "scroll",
  });
  return <DataGrid table={table} label="Stock Count" maxHeight={320} />;
}
