import { TabNavigation } from "@vera-ui/react";
import { expect, screen, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { StoryRouter } from "./router";

const meta = preview.meta({
  title: "Navigation/Tab Navigation",
  component: TabNavigation,
  parameters: { layout: "padded" },
});

const items = [
  { id: "summary", label: "Summary", href: "summary" },
  { id: "students", label: "Students", href: "students", count: 128, countLabel: "enrolled" },
  { id: "class schedule", label: "Class Schedule", href: "class schedule" },
  { id: "results", label: "Results", href: "results" },
];

/** Looks like Tabs, but each one is a page with its own address, and the Back button works. */
export const Default = meta.story({
  render: () => (
    <StoryRouter start="summary">
      {(path) => (
        <>
          <h1 className="mb-2 type-heading-04">Statistics, Second Year</h1>
          <TabNavigation aria-label="Course Pages" items={items} current={path} />
          <p className="pt-4 type-body-01 text-text-secondary">
            Your router shows the {items.find((i) => i.id === path)?.label} page here.
          </p>
        </>
      )}
    </StoryRouter>
  ),
  play: async () => {
    const link = screen.getByRole("link", { name: /Students/ });
    await userEvent.click(link);
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(screen.getByText(/shows the Students page/)).toBeVisible();
  },
});
