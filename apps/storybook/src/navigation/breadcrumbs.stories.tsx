import { House } from "@phosphor-icons/react";
import { Breadcrumbs } from "@vera-ui/react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { StoryRouter } from "./router";

const meta = preview.meta({
  title: "Navigation/Breadcrumbs",
  component: Breadcrumbs,
  parameters: { layout: "padded" },
});

/** Where the page sits, and the way back up. */
export const Default = meta.story({
  args: {
    items: [
      { label: "Home", href: "#home", icon: House },
      { label: "People", href: "#people" },
      { label: "Nicole Parker" },
    ],
  },
  play: async () => {
    await expect(screen.getByText("Nicole Parker").closest("[aria-current]")).toHaveAttribute(
      "aria-current",
      "page",
    );
  },
});

const departments = ["Finance", "Operations", "Sales", "Support"];

/** The small arrows open the neighbors, to go from one department straight to another. */
export const MoveSideways = meta.story({
  render: () => (
    <StoryRouter start="Finance">
      {(path) => (
        <div className="min-h-64">
          <Breadcrumbs
            items={[
              { label: "Home", href: "Finance", icon: House },
              { label: "Departments", href: "Finance" },
              {
                label: path,
                href: path,
                siblings: departments.map((label) => ({ label, href: label })),
              },
              { label: "Budget 2027" },
            ]}
          />
          <h1 className="mt-3 type-heading-04">{path} Budget 2027</h1>
        </div>
      )}
    </StoryRouter>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Others Beside Finance" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Sales" }));
    await expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sales Budget 2027");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  },
});

/** Deep pages fold the middle levels into a menu. */
export const Folded = meta.story({
  args: {
    items: [
      { label: "Home", href: "#1", icon: House },
      { label: "New York Campus", href: "#2" },
      { label: "Faculty of Science", href: "#3" },
      { label: "Second Year", href: "#4" },
      { label: "Statistics", href: "#5" },
      { label: "Final Exam Results" },
    ],
  },
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Show 3 More Levels" }));
    const item = await screen.findByRole("menuitem", { name: "Faculty of Science" });
    await waitFor(() => expect(item).toBeVisible());
  },
});
