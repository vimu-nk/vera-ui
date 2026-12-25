import { DataTable, FilterBar, type FilterField, TableToolbar, useDataTable } from "@vera-ui/react";
import { columns, type Invoice, invoices } from "../invoices";

const more: FilterField<Invoice>[] = [
  {
    id: "mine",
    header: "My Invoices",
    type: "boolean",
    value: (row) => row.owner === "Nicole Parker",
  },
];

export default function Example() {
  const table = useDataTable({
    rows: invoices,
    columns,
    filterFields: more,
    noun: ["invoice", "invoices"],
    pageSizes: [5, 25],
    initialView: {
      pageSize: 5,
      filters: [{ column: "mine", operator: "any-of", value: ["true"] }],
    },
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={<TableToolbar search={false} filters={<FilterBar pinned={["mine"]} />} />}
    />
  );
}
