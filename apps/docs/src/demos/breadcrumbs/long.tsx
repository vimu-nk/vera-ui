import { House } from "@phosphor-icons/react";
import { Breadcrumbs } from "@vera-ui/react";

export default function Example() {
  return (
    <Breadcrumbs
      items={[
        { label: "Home", href: "/home", icon: House },
        { label: "Sites", href: "/sites" },
        { label: "Albany Plant", href: "/sites/albany" },
        { label: "Line 2", href: "/sites/albany/2" },
        { label: "Machines", href: "/sites/albany/2/machines" },
        { label: "Press 14" },
      ]}
    />
  );
}
