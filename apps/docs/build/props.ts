import { globSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createGenerator, createProject, type GenerateOptions } from "fumadocs-typescript";
import type { Plugin } from "vite";

const PACKAGES = fileURLToPath(new URL("../../../packages/", import.meta.url));

export interface PropRow {
  name: string;
  /** The values it takes, one by one when there are only a few. */
  type: string;
  description: string;
  fallback?: string;
  required: boolean;
}

export interface PropTable {
  name: string;
  rows: PropRow[];
  /** The HTML element whose own attributes it takes as well. */
  element?: string;
}

/** Which file holds each `…Props` type. */
function findTypes(): Map<string, string> {
  const found = new Map<string, string>();
  for (const file of globSync("*/src/**/*.{ts,tsx}", { cwd: PACKAGES })) {
    const text = readFileSync(PACKAGES + file, "utf8");
    for (const [, name = ""] of text.matchAll(/^export (?:interface|type) (\w+)/gm))
      if (!found.has(name)) found.set(name, PACKAGES + file);
  }
  return found;
}

const SIZES = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"].map((size) => `"${size}"`);
/** From small to large, and a plain number last. */
const place = (size: string) => (size === "number" ? SIZES.length : SIZES.indexOf(size));

/** Sizes run from small to large, not from A to Z. */
const inSize = (type: string) => {
  const parts = type.split(" | ");
  return parts.every((part) => SIZES.includes(part) || part === "number")
    ? parts.sort((a, b) => place(a) - place(b)).join(" | ")
    : type;
};

const tidy = (type: string) =>
  inSize(
    type
      .replace(/ \| undefined$/, "")
      .replace(/React\.|import\("[^"]+"\)\./g, "")
      .replace(/ReactElement<unknown, string \| JSXElementConstructor<any>>/g, "ReactElement")
      .replace(/^\(\(event: .*\) => void\)$/, "(event) => void")
      .replace(/^\((?!.*\) \| \()(.*)\)$/, "$1")
      .replace(/, eventDetails: [\w.]+/, "")
      .replace(/^Align$/, '"start" | "center" | "end"')
      .replace(/^Side$/, '"top" | "bottom" | "left" | "right"'),
  );

/** Settings that mean the same everywhere, in Vera's own words. */
const EVERYWHERE: Record<string, Partial<PropRow>> = {
  format: { description: "How the numbers are written, the same settings as Formatted Value." },
  color: { description: "One of the chart colors, 1 to 8, or a color with a meaning." },
  bars: { description: "Plain bars, or bars built from chips that people can count." },
  direction: {
    description:
      "Whether the bars stand up as columns or lie down as rows. `auto` decides by the room.",
  },
  height: { description: "How tall the drawing is, in pixels." },
  readout: {
    description:
      "Where the numbers show up when people point: beside the pointer, or above the chart.",
  },
  onSelect: { description: "Called when somebody picks one: open what is behind it." },
  onRetry: { description: "Adds Try Again when it failed." },
  className: { description: "Extra Tailwind classes. They win over Vera's own." },
  children: { description: "What is inside it." },
  disabled: { description: "Turns it off: it fades and can't be used." },
  onClick: { description: "Called when somebody clicks it, taps it, or presses Enter or Space." },
  type: {
    description: "Use `submit` for the button that sends a form.",
    fallback: "button",
  },
  render: {
    type: "ReactElement | (props, state) => ReactElement",
    description:
      "Swaps the HTML element for a part of your own, such as your router's link. It keeps the look and the behavior.",
  },
  style: {
    type: "CSSProperties | (state) => CSSProperties",
    description: "Inline styles, or a function that returns them for the state it is in.",
  },
  pressed: { description: "Whether it is on, when your app keeps the state." },
  defaultPressed: { description: "Whether it starts on, when it keeps its own state." },
  onPressedChange: {
    description: "Called with `true` or `false` when somebody turns it on or off.",
  },
  focusableWhenDisabled: {
    description: "Lets the keyboard still reach it when it is off, so people can find out why.",
  },
  loopFocus: { description: "Whether the arrow keys go from the last tool back to the first." },
  orientation: {
    description: "Which arrow keys move through it.",
    type: '"horizontal" | "vertical"',
  },
  view: { description: "The view that is shown, when your app keeps it." },
  defaultView: { description: "The view to start with." },
  onViewChange: { description: "Called when people choose another view." },
  views: { description: "Which views people can choose from." },
  defaultDate: { description: "The day to start with. Today, unless you say otherwise." },
  onDateChange: { description: "Called when people go to other days, to load what happens then." },
  toolbar: { description: "Your own buttons or filters, beside the others above it." },
  hideToolbar: { description: "Leaves out the line with the buttons above it." },
  defaultZoom: { description: "How close to start." },
  onZoomChange: { description: "Called when people look closer or from further away." },
  defaultCriticalPath: { description: "Starts with the critical path shown." },
  onCriticalPathChange: { description: "Called when people show or hide the critical path." },
  value: { description: "The value, when your app keeps it." },
  defaultValue: { description: "The value to start with, when it keeps its own." },
  onValueChange: { description: "Called with the new value." },
  open: { description: "Whether it is open, when your app decides." },
  defaultOpen: { description: "Whether it starts open, when it decides by itself." },
  onOpenChange: { description: "Called with `true` or `false` when it opens or closes." },
  selected: { description: "What is chosen, when your app keeps it." },
  size: { description: "How tall it is. The usual size fits most pages." },
  readOnly: { description: "People can read and copy the value, and not change it." },
  required: { description: "People have to answer before they can send the form." },
  name: { description: "The name that the value has when the form is sent." },
  id: { description: "The id, for example to link to it. In a Field it gets one by itself." },
  "aria-label": { description: "The name for screen readers, when no label is in sight." },
  placeholder: { description: "A short example that shows while it is empty." },
  ref: { description: "Gives you the HTML element, for example to put the focus on it." },
  empty: { description: "What to show when there is nothing." },
  timeZone: { description: 'The place whose time it shows: "America/New_York".' },
  table: {
    description:
      "The table it works for. Inside a table's toolbar or footer it finds it by itself.",
  },
  loading: { description: "Shows that something is on its way." },
  variant: { description: "How it looks, from filled to plain text." },
  items: { description: "What to show, in the order that people see it." },
  loadingMore: { description: "Older ones are on their way." },
  options: { description: "The choices, in the order that people see them." },
  label: { description: "What people read, in Title Case." },
  title: { description: "A short heading, in Title Case." },
  description: { description: "A line with more detail, in a full sentence." },
  tone: {
    description: "What it means for people. It sets the color and, where there is one, the icon.",
  },
  appearance: { description: "How loud it is, from an outline to a solid color." },
  hideLabel: { description: "Hides the label. It is still there for screen readers." },
  headingLevel: {
    description: "Which heading its title is, so the outline of the page stays right.",
  },
  icon: { description: "An icon from Phosphor or your own set, without its size or color." },
  error: { description: "What is wrong, in a sentence that says what to do." },
  min: { description: "The lowest value people can choose." },
  max: { description: "The highest value people can choose." },
  step: { description: "How far one step goes." },
  locale: { description: "The language and country, such as `en-US`. Usually the page decides." },
  hourCycle: { description: "12 shows AM and PM. Left out, the reader's country decides." },
  disabledDays: { description: "Days that can't be chosen, such as weekends." },
  side: { description: "Which side it opens on. It turns over when there is no room." },
  align: { description: "Which edge it lines up with." },
  actions: { description: "One or two buttons or links." },
  href: { description: "Where it leads. It becomes a real link." },
  nativeButton: {
    description: "Say `false` when `render` gives something that is not a `<button>`.",
  },
};

/** Plain HTML settings worth naming on anything that works like a button. */
const BUTTON = ["children", "disabled", "onClick", "type"];

/** The same for one item of a list, where some names mean something else. */
const IN_ITEMS: Record<string, Partial<PropRow>> = {
  id: { description: "Tells it apart from the others." },
  name: { description: "Their name, as they write it." },
  value: { description: "Its number, or what your app gets when people choose it." },
  type: {},
  image: { description: "The address of a picture." },
  date: { description: "When it happened." },
  presence: { description: "Whether they can be reached now." },
};

/** Words that a part comes with, such as `clearLabel`. */
const WORDS = { description: "Your own words for it, for example in another language." };

const missing = new Set<string>();
let types: Map<string, string> | undefined;
let project: ReturnType<typeof createProject> | undefined;

/** The settings of a part, read from the library's own types, and the file they are in. */
export async function readProps(part: string): Promise<{ table: PropTable; file: string }> {
  types ??= findTypes();
  const name = types.has(`${part}Props`) ? `${part}Props` : part;
  const file = types.get(name);
  if (!file) throw new Error(`No type called ${part}Props in packages`);
  project ??= createProject({ tsconfigPath: `${PACKAGES}react/tsconfig.json` });
  const own = new Map<string, number>();
  const options: GenerateOptions = {
    transform(entry, _type, symbol) {
      const from = symbol.declarations.map((each) => String(each.path)).join(" ");
      if (/packages\/\w+\/src|tailwind-variants/.test(from)) own.set(entry.name, 1);
      // Settings that come from a style's variants have no place of their own in the code.
      else if (!from) own.set(entry.name, 1);
      else if (from.includes("@base-ui")) own.set(entry.name, 2);
    },
  };
  const [doc] = await createGenerator({ project: await project }).generateDocumentation(
    { path: file },
    name,
    options,
  );
  if (!doc) throw new Error(`${name} could not be read`);
  // What people must give comes first, then Vera's own settings, then those of Base UI.
  const place = (row: PropRow) =>
    row.name === "className" ? 3 : row.required ? 0 : (own.get(row.name) ?? 1);
  const button = doc.entries.some((entry) => entry.name === "formAction");
  const rows = doc.entries
    .filter(
      ({ name: each }) =>
        own.has(each) || each === "className" || (button && BUTTON.includes(each)),
    )
    .map((entry): PropRow => {
      const usual: Partial<PropRow> | undefined =
        (name.endsWith("Props") ? undefined : IN_ITEMS[entry.name]) ??
        EVERYWHERE[entry.name] ??
        (/(?:Label|Text)$/.test(entry.name) ? WORDS : undefined);
      const mine = own.get(entry.name) === 1;
      const description = (mine && entry.description) || usual?.description || entry.description;
      if (!description) missing.add(`${name}.${entry.name}`);
      const fallback = entry.tags.find((tag) => /^default/.test(tag.name))?.text ?? usual?.fallback;
      return {
        name: entry.name,
        type: usual?.type ?? tidy(entry.type),
        description: description.replace(/\s*\n\s*/g, " "),
        ...(fallback ? { fallback: fallback.trim() } : {}),
        required: entry.required,
      };
    })
    .sort((a, b) => place(a) - place(b));
  return { table: { name: name.replace(/Props$/, ""), rows }, file };
}

/** Stops the type checker, or the build would never end. */
export async function closeProps(): Promise<void> {
  const open = project;
  project = undefined;
  (await open)?.close();
}

/**
 * `virtual:props/Button` is the table of a part's settings, made while the site is built.
 * Attributes that every HTML element has are left out.
 */
export function props(): Plugin {
  return {
    name: "vera-docs-props",
    resolveId: (id) => (id.startsWith("virtual:props/") ? `\0${id}` : undefined),
    async load(id) {
      if (!id.startsWith("\0virtual:props/")) return;
      const { table, file } = await readProps(id.slice("\0virtual:props/".length));
      this.addWatchFile(file);
      return `export default ${JSON.stringify(table)};`;
    },
    async closeBundle() {
      await closeProps();
      if (missing.size) console.warn(`No description yet: ${[...missing].join(", ")}`);
      missing.clear();
    },
  };
}
