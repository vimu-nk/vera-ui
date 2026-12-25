import { Container, ItemList } from "@vera-ui/react";
import { useState } from "react";

const orders = [
  {
    id: "4471",
    title: "Order 4471",
    description: "Brightwell Tires",
    to: "Providence, today at 4:00 PM",
  },
  {
    id: "4470",
    title: "Order 4470",
    description: "Camden Harbor",
    to: "Camden, tomorrow at 9:00 AM",
  },
  {
    id: "4468",
    title: "Order 4468",
    description: "Lansdowne Traders",
    to: "Burlington, on Monday",
  },
];

export default function Example() {
  const [chosen, setChosen] = useState(["4471"]);
  const order = orders.find(({ id }) => id === chosen[0]);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <ItemList
        label="Orders"
        selection="single"
        selected={chosen}
        onSelectedChange={setChosen}
        items={orders}
      />
      <Container title={order?.title}>
        <p className="type-body-01">{order?.to}</p>
      </Container>
    </div>
  );
}
