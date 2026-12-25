import { Tag, tagColorFor } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      {["Brakes", "Tires", "Engine", "Lights", "Body", "Glass", "Paint"].map((name) => (
        <Tag key={name} color={tagColorFor(name)}>
          {name}
        </Tag>
      ))}
    </div>
  );
}
