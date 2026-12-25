import { KanbanBoard, type KanbanBoardProps, type KanbanCard, Lozenge } from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { team } from "../data-display/data";
import { settled } from "../layout/settled";
import { day, wait } from "./data";

const meta = preview.meta({
  title: "Boards and Schedules/Kanban Board",
  component: KanbanBoard,
  parameters: { layout: "padded" },
});

interface Task extends KanbanCard {
  due?: string;
  tone?: "warning" | "neutral";
}

const who = (...at: number[]) => at.flatMap((i) => team[i] ?? []);
const columns = [
  { id: "todo", title: "To Do" },
  { id: "doing", title: "In Progress", limit: 3 },
  { id: "check", title: "Quality Check", limit: 2 },
  { id: "done", title: "Done", done: true },
];
const tasks: Task[] = [
  {
    id: "t1",
    column: "todo",
    lane: "finance",
    title: "Close November Payroll",
    note: "412 employees",
    people: who(0),
    due: "Due today",
    tone: "warning",
  },
  {
    id: "t2",
    column: "todo",
    lane: "people",
    title: "Plan the Induction Day",
    note: "8 new starters in January",
    people: who(4, 6),
  },
  {
    id: "t3",
    column: "todo",
    lane: "finance",
    title: "Renew Insurance for 14 Vans",
    people: who(2),
    due: "Due Dec 31",
  },
  { id: "t4", column: "todo", lane: "people", title: "Update the Leave Policy", since: day(-9) },
  {
    id: "t5",
    column: "doing",
    lane: "finance",
    title: "Match Supplier Invoices",
    note: "37 of 52 done",
    people: who(2, 0),
    since: day(-1),
  },
  {
    id: "t6",
    column: "doing",
    lane: "people",
    title: "Exam Class Schedule for Grade 11",
    note: "Hall B is taken on Friday",
    people: who(5),
    blocked: "Waiting for the hall",
    since: day(-6),
  },
  {
    id: "t7",
    column: "check",
    lane: "people",
    title: "Employee Handbook, New Edition",
    people: who(6, 4),
    since: day(-7),
  },
  {
    id: "t8",
    column: "check",
    lane: "finance",
    title: "Fuel Card Report",
    note: "Q4 2026",
    people: who(1),
    since: day(-2),
  },
  {
    id: "t9",
    column: "done",
    lane: "finance",
    title: "Order New Laptops",
    note: "24 for the Albany branch",
    people: who(3),
    since: day(-12),
  },
];

function Board({
  fails,
  start = tasks,
  ...props
}: Partial<KanbanBoardProps<Task>> & { fails?: string; start?: Task[] }): ReactElement {
  const [cards, setCards] = useState(start);
  const [open, setOpen] = useState<string | null>(null);
  return (
    <KanbanBoard<Task>
      label="Office Work"
      columns={columns}
      cards={cards}
      openId={open}
      onOpen={(card) => setOpen(card.id === open ? null : card.id)}
      onMove={async ({ cards: next }) => {
        await wait(fails ? 900 : 250);
        if (fails) throw new Error(fails);
        setCards(next);
      }}
      onAdd={(title, column, lane) =>
        setCards((all) => [...all, { id: `new-${all.length}`, title, column, lane }])
      }
      renderCard={(card) =>
        card.due ? <Lozenge tone={card.tone ?? "neutral"}>{card.due}</Lozenge> : null
      }
      {...props}
    />
  );
}

/** Drag cards between columns. The notches show the limit, and a card says when it stands still. */
export const Default = meta.story({
  name: "Board",
  render: () => <Board />,
});

/** One more than the limit is allowed, but nobody can miss it. */
export const OverTheLimit = meta.story({
  name: "Over the Limit",
  render: () => <Board />,
  play: async ({ canvas }) => {
    canvas.getByRole("button", { name: "Match Supplier Invoices" }).focus();
    await userEvent.keyboard(" {ArrowRight}");
    await waitFor(() => expect(canvas.getByText("3 cards, the limit is 2")).toBeVisible());
    await userEvent.keyboard(" ");
    await waitFor(() => expect(canvas.getByText(/over the limit/)).toBeInTheDocument());
    await settled();
  },
});

/** Every card has a menu with the same moves, for people who do not drag. */
export const MoveTo = meta.story({
  name: "Move Without Dragging",
  render: () => <Board whenFull="block" />,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Actions for Update the Leave Policy" }),
    );
    await expect(await screen.findByRole("menuitem", { name: /Quality Check/ })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await settled();
  },
});

/** Lanes split the board into rows. They fold away, and so do columns. */
export const Lanes = meta.story({
  name: "Lanes and Folded Columns",
  render: () => (
    <Board
      lanes={[
        { id: "finance", title: "Finance" },
        { id: "people", title: "People and Training" },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Fold Done" }));
    await expect(canvas.getByRole("button", { name: /Unfold Done/ })).toBeVisible();
    await settled();
  },
});

/** Type a title and press Enter. The field stays open for the next one. */
export const QuickAdd = meta.story({
  name: "Quick Add",
  render: () => <Board />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add Card, To Do" }));
    await userEvent.keyboard("Book the Meeting Room{Enter}");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Book the Meeting Room" })).toBeVisible(),
    );
    await settled();
  },
});

export const SavingFails = meta.story({
  name: "When Saving Fails",
  render: () => <Board fails="Only managers can approve this." />,
  play: async ({ canvas }) => {
    canvas.getByRole("button", { name: "Fuel Card Report" }).focus();
    await userEvent.keyboard(" {ArrowRight} ");
    await waitFor(
      () => expect(canvas.getByText(/Fuel Card Report is back where it was/)).toBeVisible(),
      { timeout: 4000 },
    );
    await settled();
  },
});
