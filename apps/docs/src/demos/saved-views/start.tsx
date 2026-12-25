import {
  DataTable,
  FilterBar,
  type SavedView,
  SavedViews,
  TableToolbar,
  useDataTable,
  useSavedViews,
} from "@vera-ui/react";
import { columns, invoices } from "../invoices";

const views: SavedView[] = [
  {
    id: "large",
    name: "Large and Unpaid",
    shared: true,
    locked: true,
    view: {
      filters: [
        { column: "amount", operator: "at-least", value: 3000 },
        { column: "status", operator: "none-of", value: ["paid"] },
      ],
    },
  },
  {
    id: "drafts",
    name: "Drafts to Finish",
    view: { filters: [{ column: "status", operator: "any-of", value: ["draft"] }] },
  },
];

export default function Example() {
  const saved = useSavedViews({ initial: views, defaultId: "large" });
  const table = useDataTable({
    rows: invoices,
    columns,
    noun: ["invoice", "invoices"],
    pageSizes: [5, 25],
    initialView: { pageSize: 5 },
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={
        <TableToolbar
          search={false}
          start={<SavedViews saved={saved} allLabel="All Invoices" />}
          filters={<FilterBar />}
        />
      }
    />
  );
}
