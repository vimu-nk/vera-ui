import { DataTable, type DataTableColumn, useDataTable } from "@vera-ui/react";
import { faces } from "../pictures";

interface Contact {
  id: string;
  name: string;
  email: string;
  picture?: string;
  last: number;
}

const HOUR = 3_600_000;
const contacts: Contact[] = [
  {
    id: "1",
    name: "Alice Whitman",
    email: "alice@example.com",
    picture: faces.alice,
    last: Date.now() - 3 * HOUR,
  },
  { id: "2", name: "George Hart", email: "george@example.com", last: Date.now() - 50 * HOUR },
];
const columns: DataTableColumn<Contact>[] = [
  {
    id: "name",
    header: "Customer",
    type: "person",
    image: (row) => row.picture,
    description: (row) => row.email,
  },
  { id: "last", header: "Last Contact", type: "date", dateFormat: "relative" },
];

export default function Example() {
  const table = useDataTable({ rows: contacts, columns, paging: "none" });
  return <DataTable table={table} label="Customers" />;
}
