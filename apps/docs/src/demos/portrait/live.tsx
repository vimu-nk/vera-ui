import { Portrait } from "@vera-ui/react";

export default function Example() {
  return (
    <Portrait
      label="Helen Marsh"
      className="size-40 rounded-avatar"
      look={{
        hair: "bun",
        hairColor: "white",
        skin: "fair",
        glasses: "round",
        clothes: "tee",
        clothesColor: "teal",
        background: "purple",
      }}
    />
  );
}
