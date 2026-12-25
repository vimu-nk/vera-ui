import { Bank, CalendarCheck, ChartBar, Clock, Money, Receipt, Users } from "@phosphor-icons/react";
import { AppHeader, Link, NavigationMenu, type NavigationMenuItem } from "@vera-ui/react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { VeraMark } from "./data";
import { StoryRouter } from "./router";

const meta = preview.meta({
  title: "Navigation/Navigation Menu",
  component: NavigationMenu,
  parameters: {
    layout: "fullscreen",
    // Base UI's focus guards are focusable on purpose: they pass the keyboard on to the panel.
    a11y: { context: { exclude: ["[data-base-ui-focus-guard]"] } },
  },
});

const items: NavigationMenuItem[] = [
  { id: "home", label: "Home", href: "home" },
  {
    id: "people",
    label: "People",
    columns: [
      {
        links: [
          {
            id: "employees",
            label: "Employees",
            href: "employees",
            icon: Users,
            description: "Everyone, their roles and documents.",
          },
          {
            id: "leave",
            label: "Leave",
            href: "leave",
            icon: CalendarCheck,
            description: "Requests, balances and holidays.",
          },
          {
            id: "attendance",
            label: "Attendance",
            href: "attendance",
            icon: Clock,
            description: "Shifts, hours and late arrivals.",
          },
        ],
      },
    ],
  },
  {
    id: "finance",
    label: "Finance",
    columns: [
      {
        label: "Money In",
        links: [
          {
            id: "invoices",
            label: "Invoices",
            href: "invoices",
            icon: Receipt,
            description: "Send them and see who has paid.",
          },
          {
            id: "bank",
            label: "Bank Matching",
            href: "bank",
            icon: Bank,
            description: "Tie payments to invoices.",
          },
        ],
      },
      {
        label: "Money Out",
        links: [
          {
            id: "payroll",
            label: "Payroll",
            href: "payroll",
            icon: Money,
            description: "Monthly runs and pay stubs.",
          },
          {
            id: "budgets",
            label: "Budgets",
            href: "budgets",
            icon: ChartBar,
            description: "Plans against what was spent.",
          },
        ],
      },
    ],
    featured: (
      <div className="flex h-full flex-col gap-1 rounded-container border border-border-subtle-02 p-4">
        <div className="type-heading-compact-01 text-text-primary">Year-End Checklist</div>
        <p className="type-body-compact-01 text-text-secondary">
          Close the year in nine steps, with reminders for each one.
        </p>
        <Link variant="standalone" href="year-end" className="mt-2">
          See the Steps
        </Link>
      </div>
    ),
  },
  { id: "reports", label: "Reports", href: "reports" },
];

/** In the App Header. Moving along the bar, the panel slides and resizes to the next area. */
export const InTheHeader = meta.story({
  render: () => (
    <StoryRouter start="invoices">
      {(path) => (
        <div className="min-h-96 bg-background">
          <AppHeader logo={<VeraMark />} product="Vera Books">
            <NavigationMenu items={items} current={path} />
          </AppHeader>
          <main id="main" className="p-6">
            <h1 className="type-heading-04 capitalize">{path}</h1>
          </main>
        </div>
      )}
    </StoryRouter>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "People" }));
    const leave = await screen.findByRole("link", { name: /^Leave/ });
    await waitFor(() => expect(leave).toBeVisible());
    await userEvent.click(leave);
    await expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("leave");
    await waitFor(() => expect(screen.queryByRole("link", { name: /^Leave/ })).toBeNull());
    await userEvent.click(screen.getByRole("button", { name: "Finance" }));
    await waitFor(() => expect(screen.getByText("Year-End Checklist")).toBeVisible());
  },
});

/** On a light surface. */
export const OnThePage = meta.story({
  render: () => (
    <StoryRouter start="home">
      {(path) => (
        <div className="min-h-80 bg-background px-4">
          <div className="h-12 border-border-subtle-01 border-b">
            <NavigationMenu surface="page" items={items} current={path} />
          </div>
        </div>
      )}
    </StoryRouter>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("link", { name: "Reports" }));
    await expect(screen.getByRole("link", { name: "Reports" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  },
});
