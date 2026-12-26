// Every word that a part shows can be changed by the app, so parts keep their English in a
// `words.ts` file and read it with `useWords`. This finds words that were written into a part.
import { globSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseSync, Visitor } from "oxc-parser";

const packages = fileURLToPath(new URL("../packages", import.meta.url));

/** Names that a browser, a library or a developer reads, never the people who use the app. */
const KEYS =
  /^(?:Enter|Escape|Tab|Space|Home|End|Delete|Backspace|Shift|Control|Alt|Meta|Insert|Process|Unidentified|Page(?:Up|Down)|Arrow(?:Up|Down|Left|Right)|Files|Map|Set|Date|Error|AbortError|File|Ctrl|polite|assertive)$/;
/** "BulkActionBar": the name of a part, for a message to the developer. */
const PART = /^(?:\p{Lu}\p{Ll}+){2,}$/u;
/** Settings whose value people see or hear. */
const SPOKEN =
  /^(?:aria-(?:label|description|roledescription|valuetext)|alt|label|title|hint|placeholder|description)$|(?:Label|Text|Title|Words)$/;
const LETTERS = /\p{L}{2}/u;
/** "Move Left", "Rows are sorted." or "Clear". Class names and ids don't look like that. */
const READS_LIKE_WORDS = /^\p{Lu}[\p{L}’']*(?:[\s.,:?!…]|$)/u;

function wordsIn(file, code) {
  const found = [];
  const { program } = parseSync(file, code);
  const lineOf = (at) => code.slice(0, at).split("\n").length;
  const add = (node, text) =>
    found.push({ line: lineOf(node.start), text: text.replace(/\s+/g, " ").trim() });
  /** How deep we are in something nobody reads, and in something people do. */
  let silent = 0;
  let spoken = 0;
  const literal = (node, text) => {
    if (
      silent ||
      !LETTERS.test(text) ||
      KEYS.test(text) ||
      PART.test(text) ||
      /^[A-Z]+$/.test(text)
    )
      return;
    if (spoken || READS_LIKE_WORDS.test(text)) add(node, text);
  };
  const enter = (test, count) => (node) => {
    if (test(node)) count(1);
  };
  const leave = (test, count) => (node) => {
    if (test(node)) count(-1);
  };
  const quiet = (by) => {
    silent += by;
  };
  const loud = (by) => {
    spoken += by;
  };
  const always = () => true;
  const isError = (node) => /Error$/.test(node.callee.name ?? "");
  const speaks = (node) => /^(?:announce|hint)$/.test(node.callee.name ?? "");
  const compares = (node) => /^[!=]==?$/.test(node.operator);
  const asksForWords = (node) => /^(?:useWords|wordsFor)$/.test(node.callee.name ?? "");
  const isSpoken = (node) => SPOKEN.test(node.name.name ?? "") && node.value?.type === "Literal";
  new Visitor({
    ImportDeclaration: enter(always, quiet),
    "ImportDeclaration:exit": leave(always, quiet),
    ExportNamedDeclaration: enter((node) => node.source, quiet),
    "ExportNamedDeclaration:exit": leave((node) => node.source, quiet),
    TSTypeAnnotation: enter(always, quiet),
    "TSTypeAnnotation:exit": leave(always, quiet),
    TSTypeAliasDeclaration: enter(always, quiet),
    "TSTypeAliasDeclaration:exit": leave(always, quiet),
    TSInterfaceDeclaration: enter(always, quiet),
    "TSInterfaceDeclaration:exit": leave(always, quiet),
    TSTypeParameterInstantiation: enter(always, quiet),
    "TSTypeParameterInstantiation:exit": leave(always, quiet),
    // Developers read these, not the people who use the app.
    NewExpression: enter(isError, quiet),
    "NewExpression:exit": leave(isError, quiet),
    CallExpression: (node) => {
      if (speaks(node)) loud(1);
      if (asksForWords(node)) quiet(1);
    },
    "CallExpression:exit": (node) => {
      if (speaks(node)) loud(-1);
      if (asksForWords(node)) quiet(-1);
    },
    // `way === "text"` is a question, not something people read.
    BinaryExpression: enter(compares, quiet),
    "BinaryExpression:exit": leave(compares, quiet),
    JSXAttribute: enter(isSpoken, loud),
    "JSXAttribute:exit": leave(isSpoken, loud),
    JSXText: (node) => {
      if (LETTERS.test(node.value)) add(node, node.value);
    },
    Literal: (node) => {
      if (typeof node.value === "string") literal(node, node.value);
    },
    TemplateLiteral: (node) => {
      const text = node.quasis.map((each) => each.value.cooked).join("…");
      const plain = node.quasis.map((each) => each.value.cooked).join(" ");
      // A sentence can also begin with a value: `${name} is hidden.`
      const sentence = /^\s+\p{L}+\s/u.test(node.quasis[1]?.value.cooked ?? "");
      if (!silent && LETTERS.test(plain) && (spoken || READS_LIKE_WORDS.test(text) || sentence))
        add(node, text);
    },
  }).visit(program);
  return found;
}

/**
 * Folders whose words still have to move, by package. It only gets shorter: take a folder out when
 * it is done, and never add one.
 */
const WAITING = {
  react: `
    account-menu action-bar activity-feed aging-bar ai-label alert-dialog alert-list app-header
    approval-trail avatar back-to-top badge banner bar-list bottom-navigation breadcrumbs
    calendar capacity-row change-list charts checkbox code-snippet combobox command-palette
    comment comparison-table confirm-popover container copy-button countdown dashboard-board
    date-picker date-range-picker date-time-picker dialog draft-plan drawer empty-state
    error-boundary event-calendar feature-tour field file-list file-upload floor-plan form
    formatted-value freshness full-screen-task gantt-chart gauge icon-button image-viewer
    import-steps info-tip inline-edit inline-message kanban-board kbd key-figure key-value-list
    keyboard-shortcuts lib loading-bar measure-tree menu-button navigation-menu
    notification-panel number-input on-this-page one-time-code org-chart page-header
    password-input period-picker person pinned-and-recent print-sheet priority-indicator
    process-diagram progress-bar proportion-bar record-pager record-presence repeat-picker
    repeating-rows resizable-panels resource-schedule save-bar schedule scorecard search-input
    section-message select select-panel sensitive-value session-timeout setup-checklist
    shift-schedule show-more side-navigation side-panels skip-link slider split-view
    stacked-headers steps table tabs tag tag-input target-bar task-tray text-input time-input
    timeline toast toolbar tree trend unplanned-list unsaved-changes view-switcher wizard
    work-queue working-hours workspace-switcher workspace-tabs
  `,
  shipping: `
    bay-plan berth-plan carbon-rating container-journey crane-plan crane-productivity
    cut-off-times equipment-balance free-time-clock leg-utilization lib port-rotation
    reefer-monitor schedule-recovery speed-fuel-curve vessel-map vessel-profile vessel-schedule
    yard-map
  `,
  maps: `
    controls.tsx journey-playback.tsx location-picker.tsx map-card.tsx map-view.tsx
    map-with-list.tsx marker.tsx settings.tsx streets
  `,
  barcodes: `
    code-label code-scanner lib qr-code scan-field scan-list
  `,
  signature: `
    lib sign-off signature-field signature-pad signed-record
  `,
  editor: `
    lib mention message-box rich-text-editor rich-text-view template-editor
  `,
  rive: `
    rive-player
  `,
};
const waiting = new Set(
  Object.entries(WAITING).flatMap(([name, folders]) =>
    folders
      .trim()
      .split(/\s+/)
      .map((folder) => `${name}/src/${folder}`),
  ),
);

// Name folders to see what is left in them: `node scripts/check-words.mjs react/src/dialog`.
const only = process.argv.slice(2);
const unfinished = new Set();
let wrong = 0;
for (const path of globSync("*/src/**/*.{ts,tsx}", { cwd: packages }).sort()) {
  const file = path.replaceAll("\\", "/");
  if (/(?:^|\/)(?:words|[\w-]+\.words)\.ts$/.test(file)) continue;
  if (only.length > 0 && !only.some((each) => file.includes(each))) continue;
  const folder = file.split("/").slice(0, 3).join("/");
  const found = wordsIn(file, readFileSync(`${packages}/${file}`, "utf8"));
  if (found.length > 0) unfinished.add(folder);
  if (only.length === 0 && waiting.has(folder)) continue;
  for (const { line, text } of found) {
    wrong += 1;
    console.error(`packages/${file}:${line}  ${text}`);
  }
}
if (wrong)
  console.error("\nPut these words in the `words.ts` of the part, and read them with useWords.");
if (only.length === 0)
  for (const folder of waiting)
    if (!unfinished.has(folder)) {
      wrong += 1;
      console.error(`${folder} is done, so take it out of the list in scripts/check-words.mjs.`);
    }
if (wrong) process.exit(1);
