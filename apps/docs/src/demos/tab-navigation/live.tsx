import { TabNavigation } from "@vera-ui/react";
import { usePathname } from "your-router";

export default function Example() {
  const path = usePathname("/employees/417");
  return (
    <TabNavigation
      aria-label="Employee Pages"
      current={path}
      items={[
        { id: "/employees/417", label: "Overview", href: "/employees/417" },
        {
          id: "/employees/417/documents",
          label: "Documents",
          href: "/employees/417/documents",
          count: 6,
        },
        { id: "/employees/417/history", label: "History", href: "/employees/417/history" },
      ]}
    />
  );
}
