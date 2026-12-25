import { SegmentedControl } from "@vera-ui/react";
import { type ReactElement, useState } from "react";

const SCALE = [
  ["025", 2],
  ["050", 4],
  ["075", 6],
  ["100", 8],
  ["150", 12],
  ["200", 16],
  ["250", 20],
  ["300", 24],
  ["400", 32],
  ["500", 40],
  ["600", 48],
  ["800", 64],
  ["1000", 80],
  ["1200", 96],
  ["2000", 160],
] as const;

export function SpaceScale(): ReactElement {
  return (
    <div className="my-6 grid grid-cols-[7rem_4rem_minmax(0,1fr)] items-center gap-y-1.5">
      {SCALE.map(([name, px]) => (
        <div key={name} className="contents">
          <code className="bg-transparent p-0 type-code-01">space-{name}</code>
          <span className="type-body-compact-01 tabular-nums text-text-secondary">{px} px</span>
          <span className="h-3 max-w-full bg-interactive" style={{ width: px }} />
        </div>
      ))}
    </div>
  );
}

const ROOM = [
  ["Inside a card", "inset-xl"],
  ["Inside a table cell", "inset-md"],
  ["Between fields", "stack-md"],
  ["Between sections", "section-gap"],
  ["Between a label and its icon", "inline-sm"],
  ["Beside the page", "page-margin"],
] as const;

/** The names of spaces, with the size they have in each density. */
export function NamedSpaces(): ReactElement {
  const [density, setDensity] = useState<"default" | "compact">("default");
  return (
    <div className="my-6">
      <SegmentedControl
        aria-label="Density"
        value={density}
        onValueChange={(next) => setDensity(next as typeof density)}
        options={[
          { value: "default", label: "Default" },
          { value: "compact", label: "Compact" },
        ]}
      />
      <ul
        data-density={density}
        className="mt-4 mb-0 list-none border-border-subtle-01 border-t p-0"
      >
        {ROOM.map(([where, name]) => (
          <li
            key={name}
            className="m-0 grid grid-cols-[minmax(0,1fr)_7rem_3rem] items-center gap-4 border-border-subtle-01 border-b py-2.5 md:grid-cols-[14rem_8rem_minmax(0,1fr)]"
          >
            <span className="type-body-01">{where}</span>
            <code className="bg-transparent p-0 type-code-02">{name}</code>
            <span
              className="h-4 bg-interactive transition-[width] duration-moderate-02 ease-productive-standard reduced-motion:transition-none"
              style={{ width: `var(--vera-space-${name})` }}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
