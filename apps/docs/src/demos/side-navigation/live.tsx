import { House, Money, Package, Users } from "@phosphor-icons/react";
import { type NavSection, SideNavigation, SideNavigationProvider } from "@vera-ui/react";
import { usePathname } from "your-router";

const sections: NavSection[] = [
  {
    id: "work",
    items: [
      { id: "/home", label: "Home", href: "/home", icon: House },
      { id: "/orders", label: "Orders", href: "/orders", icon: Package, count: 4 },
      {
        id: "/people",
        label: "People",
        icon: Users,
        items: [
          { id: "/people/employees", label: "Employees", href: "/people/employees" },
          { id: "/people/leave", label: "Leave", href: "/people/leave" },
        ],
      },
    ],
  },
  {
    id: "more",
    label: "Money",
    items: [{ id: "/payroll", label: "Payroll", href: "/payroll", icon: Money }],
  },
];

export default function Example() {
  const path = usePathname();
  return (
    <SideNavigationProvider shortcut={null}>
      <div className="flex h-80 w-[36rem] max-w-full border border-border-subtle-01">
        <SideNavigation
          label="Vera Works"
          sections={sections}
          current={path}
          goToShortcuts={false}
        />
        <p className="flex-1 p-6 type-body-01">You are at {path}.</p>
      </div>
    </SideNavigationProvider>
  );
}
