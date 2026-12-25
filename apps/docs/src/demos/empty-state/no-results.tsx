import { Button, EmptyState, SearchInput } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [query, setQuery] = useState("Birminghm");
  const cities = ["Columbus", "Raleigh", "Boston", "Baltimore"].filter((city) =>
    city.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className="mx-auto grid max-w-md gap-3">
      <SearchInput aria-label="Search Cities" value={query} onValueChange={setQuery} />
      {cities.length ? (
        <ul className="type-body-01">
          {cities.map((city) => (
            <li key={city} className="py-1">
              {city}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          kind="no-results"
          size="sm"
          headingLevel={4}
          title={`Nothing Matches "${query}"`}
          actions={
            <Button size="sm" variant="secondary" onClick={() => setQuery("")}>
              Clear Search
            </Button>
          }
        >
          Check the spelling, or search for a part of the name.
        </EmptyState>
      )}
    </div>
  );
}
