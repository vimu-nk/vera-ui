import { DataTable, type DataTableColumn, useDataTable } from "@vera-ui/react";

interface Slot {
  id: string;
  time: string;
  left: number;
  price: number;
}

const slots: Slot[] = [
  { id: "1", time: "8:00 AM to 10:00 AM", left: 3, price: 4.5 },
  { id: "2", time: "10:00 AM to 12:00 PM", left: 0, price: 4.5 },
  { id: "3", time: "12:00 PM to 4:00 PM", left: 11, price: 0 },
];
const columns: DataTableColumn<Slot>[] = [
  { id: "time", header: "Time" },
  { id: "left", header: "Places Left", type: "number" },
  { id: "price", header: "Price", type: "money" },
];

export default function Example() {
  const table = useDataTable({
    rows: slots,
    columns,
    noun: ["time", "times"],
    paging: "none",
    selectable: (slot) => slot.left > 0,
    selectionMode: "one",
    initialSelection: ["3"],
  });
  return <DataTable table={table} label="Delivery Times" />;
}
