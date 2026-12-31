import { Buildings, FileText, Folder, UsersThree } from "@phosphor-icons/react";
import { Lozenge, SearchInput, Tree, type TreeItem } from "@vera-ui/react";
import { useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { middleOf } from "../middle";

const departments: TreeItem[] = [
  {
    id: "head",
    label: "Head Office",
    icon: Buildings,
    count: 84,
    children: [
      {
        id: "finance",
        label: "Finance",
        icon: UsersThree,
        count: 22,
        children: [
          { id: "payroll", label: "Payroll", icon: UsersThree, count: 6 },
          { id: "accounts", label: "Accounts Payable", icon: UsersThree, count: 9 },
          { id: "tax", label: "Tax", icon: UsersThree, count: 7 },
        ],
      },
      { id: "people", label: "People and Culture", icon: UsersThree, count: 14 },
      { id: "it", label: "Technology", icon: UsersThree, count: 48 },
    ],
  },
  {
    id: "albany",
    label: "Albany Branch",
    icon: Buildings,
    count: 31,
    children: [
      { id: "albany-sales", label: "Sales", icon: UsersThree, count: 12 },
      { id: "albany-stores", label: "Stores", icon: UsersThree, count: 19 },
    ],
  },
  { id: "baltimore", label: "Baltimore Branch", icon: Buildings, count: 18 },
];

const meta = preview.meta({
  title: "Data Display/Tree",
  component: Tree,
  parameters: { layout: "padded" },
  args: { items: departments, label: "Departments" },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
});

function Selecting() {
  const [selected, setSelected] = useState("payroll");
  return (
    <Tree
      items={departments}
      label="Departments"
      selected={selected}
      onSelectedChange={setSelected}
      defaultExpanded={["head", "finance"]}
    />
  );
}
/** Arrow keys move and open, a letter jumps, and the needle glides to what is chosen. */
export const Default = meta.story({
  render: () => <Selecting />,
  play: async ({ canvas }) => {
    // The needle is right at once, also while the rows still slide in, and at the row's edge.
    const row = canvas.getByRole("treeitem", { name: /Payroll/ });
    const needle = canvas.getByRole("tree").querySelector("[data-nav-marker]") as HTMLElement;
    await expect(needle.offsetTop).toBe(row.offsetTop + 6);
    await expect(needle.offsetLeft).toBe(0);
    await userEvent.click(canvas.getByRole("treeitem", { name: /Tax/ }));
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}{ArrowLeft}");
    await expect(canvas.getByRole("treeitem", { name: /Finance/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await userEvent.keyboard("{ArrowRight}b");
    await expect(canvas.getByRole("treeitem", { name: /Baltimore/ })).toHaveFocus();
  },
});

function Checking() {
  const [checked, setChecked] = useState<string[]>(["payroll", "tax"]);
  return (
    <Tree
      items={departments}
      label="Who Gets This Message"
      checkable
      checked={checked}
      onCheckedChange={setChecked}
      defaultExpanded={["head", "finance"]}
    />
  );
}
/** Checking a branch checks all of it. A dash means only some are checked. */
export const Checkboxes = meta.story({
  render: () => <Checking />,
  play: async ({ canvas }) => {
    const finance = canvas.getByRole("treeitem", { name: /Finance/ });
    await expect(finance).toHaveAttribute("aria-checked", "mixed");
    // The line comes down from the checkbox that controls the ones under it.
    const box = finance.querySelector(":scope > .rounded-choice") as Element;
    const lines = canvas
      .getByRole("treeitem", { name: /Payroll/ })
      .querySelectorAll(":scope > .bg-tree-guide");
    await expect(lines).toHaveLength(2);
    await expect(Math.abs(middleOf(lines[1] as Element).x - middleOf(box).x)).toBeLessThan(1);
    await userEvent.click(canvas.getByText("Finance"));
    await expect(finance).toHaveAttribute("aria-checked", "true");
    await userEvent.click(canvas.getByText("Albany Branch"));
  },
});

let tries = 0;
const load = async (item: TreeItem): Promise<TreeItem[]> => {
  await new Promise((done) => setTimeout(done, 500));
  if (item.id === "2024" && tries++ === 0) throw new Error("offline");
  return ["Exam Papers", "Results", "Attendance"].map((label) => ({
    id: `${item.id}-${label}`,
    label: `${label} ${item.label}`,
    icon: FileText,
    end: label === "Results" ? <Lozenge tone="success">Final</Lozenge> : undefined,
  }));
};
/** Branches can load when they open. The 2024 folder fails once, to show Try Again. */
export const LoadsWhenOpened = meta.story({
  args: {
    label: "Archive",
    items: ["2026", "2025", "2024"].map((year) => ({
      id: year,
      label: year,
      icon: Folder,
      hasChildren: true,
    })),
    loadChildren: load,
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByText("2026"));
    await waitFor(() => expect(canvas.getByText("Results 2026")).toBeVisible(), { timeout: 3000 });
    await userEvent.click(canvas.getByText("2024"));
    await waitFor(() => expect(canvas.getByText(/Couldn't load/)).toBeVisible(), { timeout: 3000 });
    await waitFor(() =>
      expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
    );
  },
});

function Searching() {
  const [query, setQuery] = useState("s");
  return (
    <div className="flex flex-col gap-3">
      <SearchInput aria-label="Find a Department" value={query} onValueChange={setQuery} />
      <Tree items={departments} label="Departments" search={query} />
    </div>
  );
}
/** Searching opens the branches that lead to a match. */
export const Search = meta.story({
  render: () => <Searching />,
  play: async ({ canvas }) => {
    const box = canvas.getByRole("searchbox");
    await userEvent.clear(box);
    await userEvent.type(box, "pay");
    await waitFor(() =>
      expect(canvas.getByRole("treeitem", { name: /Accounts Payable/ })).toBeVisible(),
    );
    await expect(canvas.queryByRole("treeitem", { name: /Albany/ })).toBeNull();
  },
});
