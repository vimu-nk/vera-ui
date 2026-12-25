import { cn, SegmentedControl } from "@vera-ui/react";
import { type ReactElement, useState } from "react";

const SCREENS = [
  { id: "sm", label: "Phone", from: 320, columns: 4, margin: 16, draw: 390 },
  { id: "md", label: "Tablet", from: 672, columns: 8, margin: 24, draw: 820 },
  { id: "lg", label: "Laptop", from: 1056, columns: 16, margin: 32, draw: 1200 },
  { id: "xl", label: "Desktop", from: 1312, columns: 16, margin: 32, draw: 1440 },
] as const;

/** The columns of each screen size, drawn to scale. */
export function PageGrid(): ReactElement {
  const [id, setId] = useState<string>("lg");
  const screen = SCREENS.find((each) => each.id === id) ?? SCREENS[2];
  return (
    <figure className="my-6">
      <SegmentedControl
        aria-label="Screen"
        value={id}
        onValueChange={setId}
        options={SCREENS.map(({ id: value, label }) => ({ value, label }))}
      />
      <div className="mt-4 flex h-56 justify-center rounded-container border border-border-subtle-01 bg-layer-sunken py-4">
        <div
          className="flex h-full overflow-hidden rounded-control border border-border-strong-01 bg-background transition-[width,padding] duration-moderate-02 ease-productive-standard reduced-motion:transition-none"
          style={{
            width: `${(screen.draw / 1500) * 100}%`,
            paddingInline: `${(screen.margin / 1500) * 100}%`,
            gap: "0.8%",
          }}
        >
          {Array.from({ length: screen.columns }, (_, at) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: columns are only counted
              key={at}
              className={cn("h-full min-w-0 flex-1 bg-border-interactive/25")}
            />
          ))}
        </div>
      </div>
      <figcaption aria-live="polite" className="mt-2 type-body-01 text-text-secondary">
        <code>{screen.id}</code> starts at {screen.from} px: {screen.columns} columns, 16 px between
        them and {screen.margin} px on each side.
      </figcaption>
    </figure>
  );
}
