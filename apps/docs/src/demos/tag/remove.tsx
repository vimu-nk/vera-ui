import { Button, Tag } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [tags, setTags] = useState(["Forklift License", "First Aid", "Welding"]);
  return (
    <div className="flex min-h-6 flex-wrap items-center gap-2">
      {tags.map((name) => (
        <Tag key={name} onRemove={() => setTags(tags.filter((each) => each !== name))}>
          {name}
        </Tag>
      ))}
      {tags.length < 3 && (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setTags(["Forklift License", "First Aid", "Welding"])}
        >
          Bring Them Back
        </Button>
      )}
    </div>
  );
}
