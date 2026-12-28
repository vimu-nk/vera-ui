import {
  Bank,
  Briefcase,
  Buildings,
  CalendarCheck,
  ChartBar,
  Gear,
  House,
  Lifebuoy,
  Money,
  Package,
  Receipt,
  ShoppingCart,
  Student,
  Truck,
  User,
  Users,
} from "@phosphor-icons/react";
import type { NavSection, PinnedRecord, Workspace } from "@vera-ui/react";

/** Vera's three rising bars, for the stories. */
export function VeraMark() {
  return (
    <span aria-hidden="true" className="flex h-4 items-end gap-0.5">
      <span className="h-2 w-[3px] bg-icon-interactive" />
      <span className="h-3 w-[3px] bg-icon-interactive" />
      <span className="h-4 w-[3px] bg-icon-interactive" />
    </span>
  );
}

export const sections: NavSection[] = [
  {
    id: "main",
    items: [
      { id: "home", label: "Home", icon: House, href: "home", goTo: "h" },
      {
        id: "approvals",
        label: "Approvals",
        icon: CalendarCheck,
        href: "approvals",
        count: 12,
        countLabel: "waiting for you",
        countTone: "danger",
        goTo: "a",
      },
    ],
  },
  {
    id: "work",
    label: "Work",
    items: [
      {
        id: "people",
        label: "People",
        icon: Users,
        items: [
          { id: "employees", label: "Employees", href: "employees" },
          { id: "leave", label: "Leave", href: "leave", count: 4, countLabel: "requests" },
          { id: "attendance", label: "Attendance", href: "attendance" },
        ],
        action: { label: "New Employee" },
      },
      {
        id: "sales",
        label: "Sales",
        icon: ShoppingCart,
        items: [
          { id: "quotes", label: "Quotes", href: "quotes" },
          { id: "orders", label: "Orders", href: "orders" },
          { id: "invoices", label: "Invoices", href: "invoices" },
        ],
        action: { label: "New Invoice" },
      },
      {
        id: "stock",
        label: "Stock",
        icon: Package,
        href: "stock",
        count: 38,
        countLabel: "items running low",
        action: { label: "New Item" },
        goTo: "s",
      },
      { id: "vehicles", label: "Vehicles", icon: Truck, href: "vehicles", goTo: "v" },
      { id: "payroll", label: "Payroll", icon: Money, href: "payroll", goTo: "p" },
    ],
  },
  {
    id: "insight",
    label: "Insight",
    items: [
      { id: "reports", label: "Reports", icon: ChartBar, href: "reports", goTo: "r" },
      {
        id: "help",
        label: "Help Center",
        icon: Lifebuoy,
        href: "https://example.com",
        external: true,
      },
    ],
  },
];

export const settings: NavSection[] = [
  {
    id: "you",
    label: "You",
    items: [
      { id: "profile", label: "Profile", href: "profile" },
      { id: "alerts", label: "Notifications", href: "alerts" },
    ],
  },
  {
    id: "company",
    label: "Company",
    items: [
      { id: "members", label: "Members", href: "members", count: 3, countLabel: "invited" },
      { id: "roles", label: "Roles and Access", href: "roles" },
      { id: "billing", label: "Billing", href: "billing" },
    ],
  },
];

export const workspaces: Workspace[] = [
  { id: "new-york", label: "Lansdowne Traders", description: "New York Head Office" },
  { id: "albany", label: "Hill Country Foods", description: "Albany" },
  { id: "baltimore", label: "Southern Motors", description: "Baltimore" },
];

export const manyWorkspaces: Workspace[] = [
  ...["New York", "Albany", "Baltimore", "Portland", "Atlantic City"].map((city) => ({
    id: city.toLowerCase(),
    label: `${city} Branch`,
    description: "United States",
    group: "Branches",
  })),
  ...["Stamford Plant", "Trenton Plant", "Bridgeport Plant", "Allentown Plant"].map((name) => ({
    id: name.toLowerCase().replace(" ", "-"),
    label: name,
    description: "Production",
    group: "Plants",
  })),
];

export const records: Record<string, PinnedRecord> = {
  inv2087: { id: "inv2087", label: "Invoice 2087", href: "record/inv2087", kind: "invoice" },
  nicole: { id: "nicole", label: "Nicole Parker", href: "record/nicole", kind: "person" },
  wp: { id: "wp", label: "GFH-4070", href: "record/wp", kind: "vehicle" },
  exam: { id: "exam", label: "Grade 11 Final Exams", href: "record/exam", kind: "exam" },
  bank: { id: "bank", label: "March Bank Match", href: "record/bank", kind: "bank" },
  desk: { id: "desk", label: "Service Desk Contract", href: "record/desk", kind: "contract" },
};

export const recordIcons = {
  invoice: Receipt,
  person: User,
  vehicle: Truck,
  exam: Student,
  bank: Bank,
  contract: Briefcase,
};

export const icons = { Buildings, Gear };
