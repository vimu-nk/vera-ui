import { Button, LiveValue } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [orders, setOrders] = useState(1284);
  return (
    <div className="grid justify-items-center gap-4">
      <p className="type-heading-06">
        <LiveValue value={orders} />
      </p>
      <Button variant="secondary" onClick={() => setOrders(orders + 37)}>
        New Orders
      </Button>
    </div>
  );
}
