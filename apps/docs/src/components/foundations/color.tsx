import { announce, cn, SegmentedControl, Tooltip } from "@vera-ui/react";
import { type ReactElement, useState } from "react";

const HUES = [
  "blue",
  "gray",
  "red",
  "orange",
  "yellow",
  "lime",
  "green",
  "teal",
  "cyan",
  "purple",
  "magenta",
];
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

const copy = (text: string) =>
  navigator.clipboard.writeText(text).then(
    () => announce(`Copied ${text}`),
    () => announce("Copy Failed"),
  );

/** The eleven hues, light to dark. A click copies the name of a step. */
export function Ladder(): ReactElement {
  const [copied, setCopied] = useState("");
  return (
    <figure className="my-6">
      <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[40rem] grid-cols-[4.5rem_repeat(11,minmax(0,1fr))] gap-y-px">
          <span />
          {STEPS.map((step) => (
            <span key={step} className="pb-1 text-center type-label-01 text-text-secondary">
              {step}
            </span>
          ))}
          {HUES.map((hue) => (
            <div key={hue} className="contents">
              <span className="self-center type-label-01 text-text-secondary capitalize">
                {hue}
              </span>
              {STEPS.map((step) => {
                const name = `--vera-color-${hue}-${step}`;
                return (
                  <Tooltip key={step} content={copied === name ? "Copied" : `${hue}-${step}`}>
                    <button
                      type="button"
                      aria-label={`Copy ${hue} ${step}`}
                      onClick={() => {
                        setCopied(name);
                        void copy(name);
                      }}
                      onBlur={() => setCopied("")}
                      style={{ backgroundColor: `var(${name})` }}
                      className="relative h-9 cursor-pointer outline-none hover:z-1 hover:outline-2 hover:outline-border-interactive focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    />
                  </Tooltip>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <figcaption className="mt-2 type-helper-01 text-text-secondary">
        From step 600 on, every hue is readable as text on white. Click a step to copy its name.
      </figcaption>
    </figure>
  );
}

const ROLES = {
  Surfaces: [
    ["background", "The page itself"],
    ["layer-01", "Cards, tables and panels on the page"],
    ["layer-02", "Something on top of a card"],
    ["layer-sunken", "A well, such as a board's lanes"],
    ["layer-overlay", "Menus, dialogs and everything that floats"],
  ],
  Text: [
    ["text-primary", "Titles, values and body text"],
    ["text-secondary", "Labels, descriptions and dates"],
    ["text-error", "What went wrong, under a field"],
    ["link-primary", "Links"],
  ],
  Lines: [
    ["border-subtle-01", "Between rows and around cards"],
    ["border-field", "Around fields, dark enough to find them"],
    ["border-strong-01", "Where a line has to stand out"],
    ["focus", "The ring around what the keyboard is on"],
  ],
  Actions: [
    ["interactive", "The main button, and what is chosen"],
    ["interactive-subtle", "The row or page people are on"],
    ["toggle-off", "A switch that is off"],
  ],
} as const;

/** What each color is for. The names, never the values, go into an app. */
export function Roles(): ReactElement {
  const [kind, setKind] = useState<keyof typeof ROLES>("Surfaces");
  return (
    <div className="my-6">
      <SegmentedControl
        aria-label="Kind of Color"
        value={kind}
        onValueChange={(next) => setKind(next as keyof typeof ROLES)}
        options={Object.keys(ROLES).map((name) => ({ value: name, label: name }))}
      />
      <ul className="mt-4 mb-0 list-none border-border-subtle-01 border-t p-0">
        {ROLES[kind].map(([name, use]) => (
          <li
            key={name}
            className="m-0 flex items-center gap-4 border-border-subtle-01 border-b py-2.5"
          >
            <span
              aria-hidden="true"
              className="h-8 w-14 shrink-0 rounded-control border border-border-subtle-01"
              style={{ backgroundColor: `var(--vera-color-${name})` }}
            />
            <code className="w-40 shrink-0 bg-transparent p-0 type-code-02">{name}</code>
            <span className="min-w-0 type-body-01 text-text-secondary">{use}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const TONES = [
  ["success", "Paid", "It went well, or it is safe"],
  ["info", "In Review", "Good to know, nothing to do"],
  ["warning", "Due Tomorrow", "Look at this soon"],
  ["danger", "Overdue", "It went wrong, or it can't be undone"],
  ["discovery", "New", "Something new to try"],
  ["neutral", "Draft", "No news either way"],
] as const;

export function Tones(): ReactElement {
  return (
    <ul className="my-6 grid list-none gap-x-8 border-border-subtle-01 border-t p-0 md:grid-cols-2">
      {TONES.map(([tone, word, use]) => (
        <li
          key={tone}
          className="m-0 flex items-center gap-3 border-border-subtle-01 border-b py-2.5"
        >
          <span
            className={cn("w-28 shrink-0 rounded-tag px-2 py-0.5 type-body-compact-01 font-medium")}
            style={{
              backgroundColor: `var(--vera-color-support-${tone}-bg-subtle)`,
              color: `var(--vera-color-support-${tone}-text)`,
            }}
          >
            {word}
          </span>
          <span className="type-body-01 text-text-secondary">{use}</span>
        </li>
      ))}
    </ul>
  );
}
