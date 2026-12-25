import { SearchInput } from "@vera-ui/react";
import { useState } from "react";

const VANS = ["BCL-9021, Bay 2", "DUH-9373, Bay 5", "RVA-5323, On the Road", "HWX-3522, Bay 1"];

export default function Example() {
  const [query, setQuery] = useState("");
  const found = VANS.filter((van) => van.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="flex h-52 w-72 flex-col gap-3">
      <SearchInput
        aria-label="Search Vans"
        placeholder="Plate or bay"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onClear={() => setQuery("")}
      />
      <p aria-live="polite" className="type-helper-01 text-text-secondary">
        {found.length === 1 ? "1 van" : `${found.length} vans`}
      </p>
      <ul className="flex flex-col gap-2 type-body-compact-01">
        {found.map((van) => (
          <li key={van}>{van}</li>
        ))}
      </ul>
    </div>
  );
}
