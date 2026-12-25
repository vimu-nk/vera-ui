import { ChartKey } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set(["albany"]));
  const toggle = (key: string) =>
    setHidden((now) => {
      const next = new Set(now);
      if (!next.delete(key)) next.add(key);
      return next.size === 3 ? now : next;
    });
  return (
    <ChartKey
      mark="line"
      items={[
        { key: "newYork", name: "New York", color: 1 },
        { key: "albany", name: "Albany", color: 2 },
        { key: "baltimore", name: "Baltimore", color: 3 },
      ]}
      hidden={hidden}
      onToggle={toggle}
    />
  );
}
