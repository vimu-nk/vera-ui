import { Tag, tagColorFor } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-1">
      {["Welding", "First Aid", "Forklift", "Crane", "Paint", "Night Shift", "Driver"].map(
        (name) => (
          <Tag key={name} size="sm" color={tagColorFor(name)}>
            {name}
          </Tag>
        ),
      )}
    </div>
  );
}
