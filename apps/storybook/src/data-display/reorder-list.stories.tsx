import { Lozenge, ReorderList, type ReorderListItem } from "@vera-ui/react";
import { useState } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";

const lessons: ReorderListItem[] = [
  { id: "cash", title: "Cash and Credit", description: "12 minutes" },
  { id: "balance", title: "The Balance Sheet", description: "18 minutes" },
  { id: "income", title: "Income and Costs", description: "15 minutes" },
  { id: "quiz", title: "Check What You Know", description: "10 questions" },
];
const onReorder = fn();

const meta = preview.meta({
  title: "Data Display/Reorder List",
  component: ReorderList,
  parameters: { layout: "padded" },
  args: { label: "Lessons", items: lessons, onReorder },
  beforeEach: () => {
    onReorder.mockClear();
  },
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
});

function Ordered({
  opens = false,
  items = lessons,
}: {
  opens?: boolean;
  items?: ReorderListItem[];
}) {
  const [rows, setRows] = useState(items);
  const [open, setOpen] = useState("cash");
  return (
    <ReorderList
      label="Lessons"
      numbered={!opens}
      items={rows}
      onReorder={(ids) => {
        onReorder(ids);
        setRows(ids.flatMap((id) => rows.find((row) => row.id === id) ?? []));
      }}
      selected={opens ? open : undefined}
      onSelectedChange={opens ? setOpen : undefined}
    />
  );
}
const titles = () =>
  screen.getAllByRole("listitem").map((row) => row.querySelector(".truncate")?.textContent);

/** The number turns into the grip when people point at the row. */
export const Default = meta.story({
  render: () => <Ordered />,
  play: async ({ canvas }) => {
    const grip = canvas.getByRole("button", { name: "Move 3. Income and Costs" });
    const row = grip.closest("li") as HTMLElement;
    const { x, y, height } = grip.getBoundingClientRect();
    const at = (by: number) => ({ clientX: x + 5, clientY: y + 5 + by });
    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: grip, coords: at(0) },
      { target: grip, coords: at(-height) },
      { target: grip, coords: at(-2.2 * row.offsetHeight) },
      { keys: "[/MouseLeft]", target: grip, coords: at(-2.2 * row.offsetHeight) },
    ]);
    await expect(onReorder).toHaveBeenLastCalledWith(["income", "cash", "balance", "quiz"]);
    await expect(titles()[0]).toBe("Income and Costs");
    await settled();
  },
});

/** Alt with an arrow key moves the row, and the keyboard stays on it. The grip opens a menu. */
export const WithTheKeyboard = meta.story({
  render: () => <Ordered opens />,
  play: async ({ canvas }) => {
    const row = canvas.getByRole("button", { name: "Cash and Credit" });
    row.focus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await expect(onReorder).toHaveBeenLastCalledWith(["balance", "cash", "income", "quiz"]);
    await expect(row).toHaveFocus();
    await expect(await screen.findByText("Cash and Credit is now 2 of 4.")).toBeInTheDocument();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("button", { name: "Income and Costs" })).toHaveFocus();

    await userEvent.click(canvas.getByRole("button", { name: "Move The Balance Sheet" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Move to Bottom" }));
    await expect(onReorder).toHaveBeenLastCalledWith(["cash", "income", "quiz", "balance"]);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await settled();
  },
});

/** A press on a row opens it. Its needle comes along when the row moves. */
export const BesideDetails = meta.story({
  render: () => <Ordered opens />,
  play: async ({ canvas }) => {
    const row = canvas.getByRole("button", { name: "The Balance Sheet" });
    await userEvent.click(row);
    await expect(row).toHaveAttribute("aria-current", "true");
    await expect(onReorder).not.toHaveBeenCalled();
  },
});

/** A title that isn't text needs a `name`. */
export const OwnContent = meta.story({
  render: () => (
    <Ordered
      items={[
        {
          id: "albany",
          name: "Albany",
          title: <em>Albany</em>,
          end: <Lozenge tone="success">Loaded</Lozenge>,
        },
        { id: "hartford", title: "Hartford", end: <Lozenge tone="warning">Waiting</Lozenge> },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Move 1. Albany" })).toBeVisible();
  },
});

export const Empty = meta.story({
  render: () => (
    <ReorderList label="Lessons" items={[]} onReorder={onReorder} empty="No lessons yet." />
  ),
});
