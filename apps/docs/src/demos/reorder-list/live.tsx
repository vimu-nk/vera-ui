import { ReorderList } from "@vera-ui/react";
import { useState } from "react";

const lessons = [
  { id: "cash", title: "Cash and Credit", description: "12 minutes" },
  { id: "balance", title: "The Balance Sheet", description: "18 minutes" },
  { id: "income", title: "Income and Costs", description: "15 minutes" },
  { id: "quiz", title: "Check What You Know", description: "10 questions" },
];

export default function Example() {
  const [order, setOrder] = useState(lessons.map((lesson) => lesson.id));
  return (
    <ReorderList
      label="Lessons"
      numbered
      className="w-96 max-w-full"
      items={order.flatMap((id) => lessons.find((lesson) => lesson.id === id) ?? [])}
      onReorder={setOrder}
    />
  );
}
