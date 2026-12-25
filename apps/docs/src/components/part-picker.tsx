import { groups, styles } from "virtual:groups";
import { CheckboxGroup, CodeSnippet, LiveValue, Meter, ShowMore } from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import type { PartGroup } from "../../build/groups";

const [CORE, ...OPTIONAL] = groups as [PartGroup, ...PartGroup[]];

/** About what the styles of these groups weigh, in kB. Class names that they share count once. */
function weightOf(chosen: readonly string[]): number {
  const wanted = groups.reduce(
    (bits, { id }, bit) => (id === "core" || chosen.includes(id) ? bits | (1 << bit) : bits),
    0,
  );
  return styles.shares.reduce((sum, [mix, kB]) => (mix & wanted ? sum + kB : sum), styles.base);
}

const words = (names: readonly string[]) =>
  names.map((name) => name.replace(/([a-z0-9])([A-Z])/g, "$1 $2")).join(", ");

/** Check what the app needs, and copy the few lines that bring exactly that. */
export function PartPicker(): ReactElement {
  const [chosen, setChosen] = useState<string[]>(["actions", "forms"]);
  const weight = weightOf(chosen);
  const everything = chosen.length === OPTIONAL.length;
  const lines = everything
    ? ['@import "@vera-ui/react/theme.css";']
    : [
        '@import "@vera-ui/react/theme/base.css";',
        ...OPTIONAL.filter(({ id }) => chosen.includes(id)).map(
          ({ id }) => `@import "@vera-ui/react/theme/${id}.css";`,
        ),
      ];
  const parts = OPTIONAL.filter(({ id }) => chosen.includes(id)).flatMap((group) => group.parts);
  return (
    <section
      aria-label="Pick What You Need"
      className="not-prose my-6 overflow-hidden rounded-container border border-border-subtle-01"
    >
      <CheckboxGroup
        label="What Does Your App Use?"
        selectAll="All of It"
        value={chosen}
        onValueChange={setChosen}
        className="bg-layer-01 p-4 sm:[&>div:last-child]:grid sm:[&>div:last-child]:grid-cols-2"
        options={OPTIONAL.map(({ id, title, description }) => ({
          value: id,
          label: title,
          description,
        }))}
      />
      <div className="grid gap-x-8 gap-y-4 border-border-subtle-01 border-t p-4 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <div>
          <p className="type-label-01 text-text-secondary">Styles to Download</p>
          <p className="type-metric-02">
            <LiveValue value={weight} type="unit" unit="kilobyte" decimals={0} />
          </p>
          <Meter
            className="mt-2"
            label="Styles to Download"
            hideLabel
            value={weight}
            max={styles.all}
            valueText={`${Math.round(weight)} of ${Math.round(styles.all)} kB`}
            description={
              everything
                ? "That is all of Vera, so one line is enough."
                : `All of Vera is ${Math.round(styles.all)} kB. The colors, sizes and type alone are ${Math.round(styles.base)} kB.`
            }
          />
        </div>
        <CodeSnippet
          title="app.css"
          language="CSS"
          className="min-w-0"
          code={['@import "tailwindcss";', ...lines].join("\n")}
        />
        <div className="lg:col-span-2">
          <p className="mb-1 type-label-01 text-text-secondary">
            <LiveValue value={parts.length + CORE.parts.length} /> Parts to Work With
          </p>
          <ShowMore lines={2} className="type-body-compact-01">
            {words([...parts, ...CORE.parts].sort())}
          </ShowMore>
        </div>
      </div>
    </section>
  );
}
