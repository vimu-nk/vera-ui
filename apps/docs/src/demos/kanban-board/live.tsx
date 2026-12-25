import { KanbanBoard, type KanbanCard } from "@vera-ui/react";
import { useState } from "react";
import { day } from "../planning";

const columns = [
  { id: "todo", title: "To Do" },
  { id: "doing", title: "In Progress", limit: 2 },
  { id: "done", title: "Done", done: true },
];
const tasks: KanbanCard[] = [
  { id: "1", column: "todo", title: "Close November Payroll", note: "214 employees" },
  { id: "2", column: "todo", title: "Update the Leave Policy", since: day(-9) },
  {
    id: "3",
    column: "doing",
    title: "Match Supplier Invoices",
    note: "37 of 52 done",
    people: [{ id: "tom", name: "Tom Beckett" }],
  },
  {
    id: "4",
    column: "doing",
    title: "Plan the Safety Training",
    blocked: "Waiting for the hall",
    people: [{ id: "grace", name: "Grace Oakley" }],
  },
  { id: "5", column: "done", title: "Order New Laptops", note: "24 for Albany" },
];

export default function Example() {
  const [cards, setCards] = useState(tasks);
  return (
    <KanbanBoard
      label="Office Work"
      columns={columns}
      cards={cards}
      onMove={(move) => setCards(move.cards)}
      onAdd={(title, column) => setCards([...cards, { id: `new-${cards.length}`, title, column }])}
    />
  );
}
