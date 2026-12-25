import { ChartBar, Package, Truck } from "@phosphor-icons/react";
import { Button, SideNavigation, SideNavigationProvider, useSideNavigation } from "@vera-ui/react";
import { usePathname } from "your-router";

function Fold() {
  const navigation = useSideNavigation();
  return (
    <Button variant="secondary" onClick={navigation?.toggle}>
      {navigation?.state === "open" ? "Fold It" : "Unfold It"}
    </Button>
  );
}

export default function Example() {
  const path = usePathname();
  return (
    <SideNavigationProvider defaultState="rail" shortcut={null}>
      <div className="flex h-60 border border-border-subtle-01">
        <SideNavigation
          label="Areas"
          current={path}
          goToShortcuts={false}
          sections={[
            {
              id: "work",
              items: [
                { id: "/orders", label: "Orders", href: "/orders", icon: Package, count: 4 },
                { id: "/vehicles", label: "Vehicles", href: "/vehicles", icon: Truck },
                { id: "/reports", label: "Reports", href: "/reports", icon: ChartBar },
              ],
            },
          ]}
        />
        <div className="flex-1 p-6">
          <Fold />
        </div>
      </div>
    </SideNavigationProvider>
  );
}
