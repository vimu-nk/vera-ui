import { Breadcrumbs } from "@vera-ui/react";

export default function Example() {
  return (
    <Breadcrumbs
      items={[
        { label: "Employees", href: "/employees" },
        { label: "Warehouse", href: "/employees/warehouse" },
        { label: "Nicole Parker" },
      ]}
    />
  );
}
