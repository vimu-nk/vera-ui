import { DownloadSimple, Plus, UploadSimple } from "@phosphor-icons/react";
import { PageHeader } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="p-6">
      <PageHeader
        sticky={false}
        title="Employees"
        description="Everybody who is on the payroll in December."
        action={{ id: "new", label: "Add Employee", icon: Plus }}
        actions={[
          { id: "import", label: "Import", icon: UploadSimple },
          { id: "export", label: "Export", icon: DownloadSimple },
        ]}
      />
    </div>
  );
}
