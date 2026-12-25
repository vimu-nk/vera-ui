import { TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-64 flex-col gap-3">
      <TextInput size="sm" aria-label="Small" placeholder="Small, for tables" />
      <TextInput aria-label="Medium" placeholder="Medium, the usual one" />
      <TextInput size="lg" aria-label="Large" placeholder="Large, for thumbs" />
    </div>
  );
}
