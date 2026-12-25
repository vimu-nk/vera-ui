import { SearchHighlight, SearchInput } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [query, setQuery] = useState("late rate");
  return (
    <div className="grid w-80 max-w-full gap-3">
      <SearchInput
        aria-label="Search the Rules"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <p className="type-body-01">
        <SearchHighlight
          text="Late shifts have a rate of their own. It is one and a quarter times the hourly rate."
          query={query}
        />
      </p>
    </div>
  );
}
