import { SegmentedControl } from "@vera-ui/react";
import { type ReactElement, useState } from "react";

const CORNERS = [
  ["tag", "3 px", "Tags and checkboxes"],
  ["control", "4 px", "Buttons and fields"],
  ["container", "6 px", "Cards and tables"],
  ["overlay", "8 px", "Menus and dialogs"],
  ["full", "Round", "Avatars and dots"],
] as const;

export function Corners(): ReactElement {
  return (
    <div className="my-6 flex flex-wrap gap-x-10 gap-y-6">
      {CORNERS.map(([name, size, use]) => (
        <div key={name}>
          <div
            className="size-20 border-2 border-border-interactive bg-interactive-subtle"
            style={{ borderRadius: `var(--vera-radius-${name})` }}
          />
          <code className="mt-2 block w-fit bg-transparent p-0 type-code-02">rounded-{name}</code>
          <div className="type-helper-01 text-text-secondary">{size}</div>
          <div className="type-helper-01 text-text-secondary">{use}</div>
        </div>
      ))}
    </div>
  );
}

const DEPTHS = [
  ["none", "On the Page", "Cards, tables, panels. A thin border is enough."],
  ["raised", "Lifted", "A card that can be dragged, a table header that sticks."],
  ["overlay", "Over the Page", "Menus, popovers, lists of choices."],
  ["dialog", "In Front of Everything", "Dialogs, drawers, the command palette."],
  ["dragged", "In Your Hand", "The card or row that people are moving."],
] as const;

/** The same tile at each height above the page. */
export function Depths(): ReactElement {
  const [at, setAt] = useState("overlay");
  const depth = DEPTHS.find(([name]) => name === at) ?? DEPTHS[0];
  return (
    <figure className="my-6">
      <SegmentedControl
        aria-label="Height"
        value={at}
        onValueChange={setAt}
        options={DEPTHS.map(([value, label]) => ({ value, label }))}
        className="max-w-full overflow-x-auto"
      />
      <div className="mt-4 flex h-64 items-center justify-center rounded-container border border-border-subtle-01 bg-background">
        <div
          className="w-64 rounded-container border border-border-subtle-01 bg-layer-01 p-4 transition-[box-shadow,translate] duration-moderate-02 ease-productive-standard reduced-motion:transition-none"
          style={{
            boxShadow: at === "none" ? "none" : `var(--vera-shadow-${at})`,
            translate: `0 ${-3 * DEPTHS.indexOf(depth)}px`,
          }}
        >
          <div className="type-heading-compact-01">Bay 4: Toyota Hiace</div>
          <div className="type-helper-01 text-text-secondary">Oil service, due 2:30 PM</div>
        </div>
      </div>
      <figcaption aria-live="polite" className="mt-2 type-body-01 text-text-secondary">
        {at !== "none" && <code>shadow-{at}</code>} {depth[2]}
      </figcaption>
    </figure>
  );
}
