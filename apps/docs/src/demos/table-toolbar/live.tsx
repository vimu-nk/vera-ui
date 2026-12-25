import { Plus } from "@phosphor-icons/react";
import {
  Button,
  DataTable,
  ExportMenu,
  FilterBar,
  Icon,
  TableSettings,
  TableToolbar,
  useDataTable,
} from "@vera-ui/react";
import { columns, invoices } from "../invoices";

export default function Example() {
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
        <TableToolbar
          searchPlaceholder="Search Invoices"
          quickFilter="status"
          filters={<FilterBar />}
        >
          <TableSettings />
          <ExportMenu />
          <Button startIcon={<Icon icon={Plus} />}>New Invoice</Button>
        </TableToolbar>
      }
    />
  );
}
