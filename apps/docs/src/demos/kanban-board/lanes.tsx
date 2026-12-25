import { KanbanBoard, type KanbanCard } from "@vera-ui/react";
import { useState } from "react";

const start: KanbanCard[] = [
  { id: "1", lane: "albany", column: "new", title: "Brake Check", note: "TAH-4573" },
  { id: "2", lane: "albany", column: "repair", title: "Clutch Repair", note: "TUA-5125" },
  { id: "3", lane: "raleigh", column: "new", title: "Tire Change", note: "LLO-6724" },
  { id: "4", lane: "raleigh", column: "ready", title: "Oil Change", note: "TKP-9375" },
];

export default function Example() {
  const [cards, setCards] = useState(start);
  return (
    <KanbanBoard
      label="Repairs"
      columns={[
        { id: "new", title: "Came In" },
        { id: "repair", title: "In Repair" },
        { id: "ready", title: "Ready", done: true },
      ]}
      lanes={[
        { id: "albany", title: "Albany" },
        { id: "raleigh", title: "Raleigh" },
      ]}
      cards={cards}
      onMove={(move) => setCards(move.cards)}
    />
  );
}
