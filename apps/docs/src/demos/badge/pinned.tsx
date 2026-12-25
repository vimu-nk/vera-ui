import { ShoppingCart } from "@phosphor-icons/react";
import { Badge, Button, IconButton } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [count, setCount] = useState(3);
  return (
    <div className="flex items-center gap-6">
      <Badge count={count} tone="emphasis" label="items in the basket">
        <IconButton variant="secondary" icon={ShoppingCart} label="Cart" />
      </Badge>
      <Button size="sm" variant="ghost" onClick={() => setCount(count + 1)}>
        Add One
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setCount(0)}>
        Empty It
      </Button>
    </div>
  );
}
