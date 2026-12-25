import { SearchInput } from "@vera-ui/react";

export default function Example() {
  return (
    <SearchInput
      aria-label="Search Help"
      placeholder="A question or a word"
      shortcut={["?"]}
      className="w-72"
    />
  );
}
