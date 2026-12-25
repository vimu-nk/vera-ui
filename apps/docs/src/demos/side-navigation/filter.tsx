import { Warehouse } from "@phosphor-icons/react";
import { SideNavigation, SideNavigationProvider } from "@vera-ui/react";
import { usePathname } from "your-router";

const depots = [
  "Raleigh",
  "Ithaca",
  "Baltimore",
  "Camden",
  "Albany",
  "Providence",
  "Richmond",
  "Burlington",
];

export default function Example() {
  const path = usePathname();
  return (
    <SideNavigationProvider shortcut={null}>
      <div className="flex h-80 border border-border-subtle-01">
        <SideNavigation
          filter
          label="Depots"
          current={path}
          goToShortcuts={false}
          sections={[
            {
              id: "depots",
              label: "Depots",
              items: depots.map((name) => ({
                id: `/${name}`,
                label: name,
                href: `/${name}`,
                icon: Warehouse,
              })),
            },
          ]}
        />
        <p className="flex-1 p-6 type-body-01">Type "or" to find Providence and Burlington.</p>
      </div>
    </SideNavigationProvider>
  );
}
