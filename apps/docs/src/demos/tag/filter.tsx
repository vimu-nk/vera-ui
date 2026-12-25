import { Tag } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [on, setOn] = useState(["Tires"]);
  return (
    <div className="flex flex-wrap gap-2">
      {["Brakes", "Tires", "Engine", "Lights"].map((name) => (
        <Tag
          key={name}
          selected={on.includes(name)}
          onClick={() =>
            setOn(on.includes(name) ? on.filter((each) => each !== name) : [...on, name])
          }
        >
          {name}
        </Tag>
      ))}
    </div>
  );
}
