import { DownloadSimple } from "@phosphor-icons/react";
import { PageHeader } from "@vera-ui/react";

export default function Example() {
  return (
    <PageHeader
      sticky={false}
      title="Orders"
      action={{ id: "new", label: "New Order" }}
      actions={[{ id: "export", label: "Export", icon: DownloadSimple, menuOnly: true }]}
    />
  );
}
