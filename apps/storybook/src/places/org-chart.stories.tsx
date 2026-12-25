import { OrgChart } from "@vera-ui/react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { company } from "./data-people";

const meta = preview.meta({
  title: "Projects, People and Places/Org Chart",
  component: OrgChart,
  parameters: { layout: "padded" },
  args: { label: "Lansdowne Motor Works", people: company },
});

/** Opens at the top two levels. Press a number to open that team, or drag the space to look around. */
export const Overview = meta.story({
  play: async ({ canvas }) => {
    const finance = await canvas.findByRole("treeitem", { name: /^Roger Jamieson/ });
    finance.focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(canvas.getByRole("treeitem", { name: /^Theresa Mason/ })).toBeVisible(),
    );
    await expect(finance).toHaveAttribute("aria-expanded", "true");
    await settled();
  },
});

/** The search opens the way to a person and shows their line to the top. */
export const FindAPerson = meta.story({
  name: "Find a Person",
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("combobox", { name: "Find a Person" }), "simon");
    await userEvent.click(await screen.findByRole("option", { name: /Simon Thornton/ }));
    const found = await canvas.findByRole("treeitem", { name: /^Simon Thornton/ });
    await waitFor(() => expect(found).toHaveAttribute("aria-selected", "true"));
    await settled();
  },
});

/** The details of a person, and a way to look at one team alone. */
export const OneTeam = meta.story({
  name: "One Team",
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole("treeitem", { name: /^Diana Foster/ }));
    const details = await screen.findByRole("dialog", { name: "Diana Foster" });
    await waitFor(() => expect(within(details).getByText(/3 report directly/)).toBeVisible());
    await userEvent.click(within(details).getByRole("button", { name: "Show Only This Team" }));
    await waitFor(() =>
      expect(canvas.queryByRole("treeitem", { name: /^Nicole Parker/ })).toBeNull(),
    );
    await expect(canvas.getByRole("button", { name: "Show Everyone" })).toBeVisible();
    await settled();
  },
});

/** Everything open. */
export const AllLevels = meta.story({
  name: "All Levels",
  args: { openLevels: 9, maxHeight: 900 },
  play: async () => {
    await settled();
  },
});

/** On a phone the same teams open in a list. */
export const OnPhone = meta.story({
  name: "On a Phone",
  args: { openLevels: 3 },
  render: (args) => (
    <div className="max-w-[360px]">
      <OrgChart {...args} />
    </div>
  ),
});
