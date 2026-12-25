import { SignOut } from "@phosphor-icons/react";
import { DataTable, type DataTableColumn, useDataTable } from "@vera-ui/react";

interface Device {
  id: string;
  name: string;
  place: string;
}

const devices: Device[] = [
  { id: "1", name: "Chrome on Windows", place: "Albany" },
  { id: "2", name: "Safari on iPhone", place: "Burlington" },
];
const columns: DataTableColumn<Device>[] = [
  { id: "name", header: "Device" },
  { id: "place", header: "Last Seen In" },
];

export default function Example() {
  const table = useDataTable({
    rows: devices,
    columns,
    noun: ["device", "devices"],
    paging: "none",
  });
  return (
    <DataTable
      table={table}
      label="Signed-In Devices"
      showRowActions="always"
      rowActions={() => [{ label: "Sign Out", icon: SignOut, primary: true }]}
    />
  );
}
