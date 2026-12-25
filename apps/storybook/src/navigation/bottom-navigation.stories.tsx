import { CalendarCheck, House, Money, Users } from "@phosphor-icons/react";
import { BottomNavigation, SideNavigation, SideNavigationProvider } from "@vera-ui/react";
import { expect, screen, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { sections } from "./data";
import { StoryRouter } from "./router";

const meta = preview.meta({
  title: "Navigation/Bottom Navigation",
  component: BottomNavigation,
  parameters: { layout: "fullscreen" },
});

const items = [
  { id: "home", label: "Home", icon: House, href: "home" },
  {
    id: "approvals",
    label: "Approvals",
    icon: CalendarCheck,
    href: "approvals",
    count: 12,
    countLabel: "waiting for you",
  },
  { id: "employees", label: "People", icon: Users, href: "employees" },
  { id: "payroll", label: "Payroll", icon: Money, href: "payroll" },
];

/**
 * Phones only: up to four places and More, which opens the rest of the navigation. In this
 * preview it is shown in a phone-sized frame at any width.
 */
export const Default = meta.story({
  render: () => (
    <StoryRouter start="home">
      {(path) => (
        <SideNavigationProvider>
          <div className="relative mx-auto h-[640px] w-full max-w-[390px] overflow-hidden border-border-subtle-01 border-x bg-background">
            <main className="p-5">
              <h1 className="type-heading-03">
                {items.find((item) => item.id === path)?.label ?? path}
              </h1>
            </main>
            <BottomNavigation
              items={items}
              current={path}
              position="absolute"
              className="md:block"
            />
          </div>
          <div className="md:hidden">
            <SideNavigation sections={sections} current={path} />
          </div>
        </SideNavigationProvider>
      )}
    </StoryRouter>
  ),
  play: async () => {
    // The number sits on the icon's corner; it must not cover the middle of it.
    const approvals = screen.getByRole("link", { name: /Approvals/ });
    const icon = approvals.querySelector("svg")?.getBoundingClientRect();
    const badge = approvals.querySelector("[data-tone]")?.getBoundingClientRect();
    await expect(badge?.left).toBeGreaterThan((icon?.left ?? 0) + (icon?.width ?? 0) / 2);

    const people = screen.getByRole("link", { name: "People" });
    await userEvent.click(people);
    await expect(people).toHaveAttribute("aria-current", "page");
    await expect(screen.getByRole("button", { name: "More" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  },
});
