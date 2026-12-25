import { Archive } from "@phosphor-icons/react";
import { Button, IconButton, useToast } from "@vera-ui/react";
import { useState } from "react";

const all = ["Order 4471", "Order 4472", "Order 4473"];

export default function Example() {
  const [orders, setOrders] = useState(all);
  const toast = useToast();
  const archive = (order: string) => {
    setOrders(orders.filter((each) => each !== order));
    toast.show({
      title: `${order} Archived`,
      action: { label: "Undo", onClick: () => setOrders(orders) },
    });
  };
  return (
    <ul className="w-72 max-w-full">
      {orders.map((order) => (
        <li
          key={order}
          className="flex items-center justify-between border-border-subtle-01 border-b py-1.5 type-body-01"
        >
          {order}
          <IconButton
            size="sm"
            icon={Archive}
            label={`Archive ${order}`}
            onClick={() => archive(order)}
          />
        </li>
      ))}
      {orders.length === 0 && (
        <li>
          <Button size="sm" variant="secondary" onClick={() => setOrders(all)}>
            Bring All Back
          </Button>
        </li>
      )}
    </ul>
  );
}
