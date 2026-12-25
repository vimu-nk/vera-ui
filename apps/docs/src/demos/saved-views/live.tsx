import {
  DataTable,
  FilterBar,
  SavedViews,
  TableToolbar,
  useDataTable,
  useSavedViews,
} from "@vera-ui/react";
import { columns, invoices } from "../invoices";

export default function Example() {
  const saved = useSavedViews({
    initial: [
      {
        id: "chase",
        name: "To Chase Today",
        view: {
          filters: [{ column: "status", operator: "any-of", value: ["overdue"] }],
          sort: [{ id: "amount", desc: true }],
        },
      },
    ],
    defaultId: "chase",
  });
  const table = useDataTable({
    rows: invoices,
    columns,
    noun: ["invoice", "invoices"],
    pageSizes: [6, 25],
    initialView: { pageSize: 6 },
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={
        <TableToolbar start={<SavedViews saved={saved} canShare />} filters={<FilterBar />} />
      }
    />
  );
}
