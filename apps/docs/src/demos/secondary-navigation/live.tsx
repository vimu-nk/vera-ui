import { SecondaryNavigation } from "@vera-ui/react";
import { usePathname } from "your-router";

export default function Example() {
  const path = usePathname("/settings/company");
  return (
    <div className="flex h-72 w-[32rem] max-w-full border border-border-subtle-01 max-md:block">
      <SecondaryNavigation
        title="Settings"
        current={path}
        sections={[
          {
            id: "company",
            label: "Company",
            items: [
              { id: "/settings/company", label: "Name and Logo", href: "/settings/company" },
              { id: "/settings/depots", label: "Depots", href: "/settings/depots" },
            ],
          },
          {
            id: "you",
            label: "You",
            items: [{ id: "/settings/alerts", label: "Alerts", href: "/settings/alerts" }],
          },
        ]}
      />
      <p className="flex-1 p-6 type-body-01">You are at {path}.</p>
    </div>
  );
}
