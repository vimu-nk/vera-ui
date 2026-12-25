import {
  Anchor,
  Barcode,
  Boat,
  ChartBar,
  Gear,
  Headset,
  House,
  MapTrifold,
  Money,
  Receipt,
  ShoppingCart,
  Truck,
  Users,
  Wrench,
} from "@phosphor-icons/react";
import {
  AccountMenu,
  AppHeader,
  AppShell,
  BottomNavigation,
  FormatProvider,
  type NavSection,
  NotificationBell,
  SecondaryNavigation,
  SideNavigation,
  WorkspaceSwitcher,
} from "@vera-ui/react";
import { type ReactElement, type ReactNode, useState } from "react";
import { people, useNotifications } from "../layout/data";
import { VeraMark, workspaces } from "../navigation/data";

export type Go = (path: string) => void;
export interface PageArgs {
  go: Go;
  /** What comes after the name of the page: `["INV-2045"]` for `invoices/INV-2045`. */
  rest: string[];
}

const sections: NavSection[] = [
  { id: "main", items: [{ id: "home", label: "Home", icon: House, href: "home" }] },
  {
    id: "work",
    label: "Work",
    items: [
      { id: "invoices", label: "Invoices", icon: Receipt, href: "invoices" },
      { id: "orders", label: "Purchase Orders", icon: ShoppingCart, href: "orders" },
      { id: "receive", label: "Receive Goods", icon: Barcode, href: "receive" },
      { id: "case", label: "Customer Cases", icon: Headset, href: "case" },
      { id: "employees", label: "Employees", icon: Users, href: "employees" },
      { id: "dispatch", label: "Dispatch", icon: Truck, href: "dispatch" },
      { id: "workshop", label: "Workshop Bays", icon: Wrench, href: "workshop" },
      { id: "control", label: "Control Room", icon: MapTrifold, href: "control" },
      { id: "berths", label: "Berth Planning", icon: Boat, href: "berths" },
      { id: "voyages", label: "Voyages", icon: Anchor, href: "voyages" },
      { id: "payroll", label: "Payroll", icon: Money, href: "payroll" },
      { id: "reports", label: "Reports", icon: ChartBar, href: "reports" },
    ],
  },
  {
    id: "end",
    items: [{ id: "settings", label: "Settings", icon: Gear, href: "settings/profile" }],
  },
];

/** What is about the person stays apart from what changes things for everyone. */
export const settingsSections: NavSection[] = [
  {
    id: "you",
    label: "You",
    items: [
      { id: "profile", label: "Profile", href: "settings/profile" },
      { id: "alerts", label: "Notifications", href: "settings/alerts" },
    ],
  },
  {
    id: "company",
    label: "Lansdowne Traders",
    items: [
      { id: "company", label: "Company", href: "settings/company" },
      { id: "members", label: "Members", href: "settings/members" },
      { id: "risky", label: "Risky Actions", href: "settings/risky" },
    ],
  },
];

/** The frame around every page after signing in. */
export function Frame({
  path,
  go,
  children,
}: {
  path: string;
  go: Go;
  children: ReactNode;
}): ReactElement {
  const [workspace, setWorkspace] = useState("new-york");
  const bell = useNotifications();
  const [area = "home", part] = path.split("/");
  return (
    <FormatProvider>
      <AppShell
        // A list and the record beside it are one page, so opening a record does not start over.
        pageKey={area === "settings" ? path : area}
        header={
          <AppHeader
            logo={<VeraMark />}
            product="Vera Works"
            search={{ onOpen: () => go("search") }}
            actions={<NotificationBell {...bell} settingsHref="settings/alerts" />}
            account={
              <AccountMenu
                {...people.nicole}
                email="nicole@example.com"
                onSignOut={() => go("sign-in")}
              />
            }
          />
        }
        navigation={
          <>
            <SideNavigation
              sections={sections}
              current={area}
              header={
                <WorkspaceSwitcher
                  label="Company"
                  workspaces={workspaces}
                  value={workspace}
                  onValueChange={setWorkspace}
                />
              }
            />
            {area === "settings" && (
              <SecondaryNavigation
                title="Settings"
                sections={settingsSections}
                current={part ?? "profile"}
              />
            )}
          </>
        }
        bottomNavigation={
          <BottomNavigation
            current={area}
            items={[
              { id: "home", label: "Home", icon: House, href: "home" },
              { id: "invoices", label: "Invoices", icon: Receipt, href: "invoices" },
              { id: "employees", label: "People", icon: Users, href: "employees" },
              { id: "voyages", label: "Voyages", icon: Anchor, href: "voyages" },
              { id: "settings", label: "Settings", icon: Gear, href: "settings/profile" },
            ]}
          />
        }
      >
        {children}
      </AppShell>
    </FormatProvider>
  );
}
