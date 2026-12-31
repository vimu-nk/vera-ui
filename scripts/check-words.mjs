// Every word that a part shows can be changed by the app, so parts keep their English in a
// `words.ts` file and read it with `useWords`. This finds words that were written into a part.
import { globSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseSync, Visitor } from "oxc-parser";

const packages = fileURLToPath(new URL("../packages", import.meta.url));

/** Names that a browser, a library or a developer reads, never the people who use the app. */
const KEYS =
  /^(?:Enter|Esc|Escape|Tab|Space|Home|End|Delete|Backspace|Shift|Control|Alt|Meta|Insert|Process|Unidentified|Page(?:Up|Down)|Arrow(?:Up|Down|Left|Right)|Files|Feature|Map|Set|Date|Error|AbortError|File|Ctrl|polite|assertive)$/;
/** "BulkActionBar": the name of a part, for a message to the developer. */
const PART = /^(?:\p{Lu}\p{Ll}+){2,}$/u;
/** Settings whose value people see or hear. */
const SPOKEN =
  /^(?:aria-(?:label|description|roledescription|valuetext)|alt|label|title|hint|placeholder|description)$|(?:Label|Text|Title|Words)$/;
const LETTERS = /\p{L}{2}/u;
/** "MMM d, yyyy", "US CA MX" or "UTC": how a date is typed, countries and a time zone. */
const CODES = /^(?:[yMdHhmsa.,:/\- ]+|[A-Z]{2}(?: [A-Z]{2})+|UTC[^\p{L}]*)$/u;
/** Tells a developer what is wrong. */
const FOR_DEVELOPERS = /^Vera UI: /;
/** "Move Left", "Rows are sorted." or "Clear". Class names and ids don't look like that. */
const READS_LIKE_WORDS = /^\p{Lu}[\p{L}’']*(?:[\s.,:?!…]|$)/u;
/** ", last", " · Edited" or "(opens in a new tab)". What is left out are CSS values. */
const GLUED = /^(?:[,.:·]| ·) (?!(?:auto|left|linear)\b|\p{L}+\()\p{L}{2}|^\(\p{Ll}+ \p{L}/u;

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
      /^[A-Z]+$/.test(text) ||
      FOR_DEVELOPERS.test(text) ||
      CODES.test(text)
    )
      return;
    if (spoken || READS_LIKE_WORDS.test(text) || GLUED.test(text)) add(node, text);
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
  const takesNames = (node) =>
    /^(?:useWords|wordsFor|formatShortcut)$/.test(node.callee.name ?? "");
  const isId = (node) => node.key.name === "id";
  const isSpoken = (node) =>
    SPOKEN.test(node.name.name ?? "") &&
    /^(?:Literal|TemplateLiteral)$/.test((node.value?.expression ?? node.value)?.type ?? "");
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
      if (takesNames(node)) quiet(1);
    },
    "CallExpression:exit": (node) => {
      if (speaks(node)) loud(-1);
      if (takesNames(node)) quiet(-1);
    },
    // `way === "text"` is a question, not something people read.
    BinaryExpression: enter(compares, quiet),
    "BinaryExpression:exit": leave(compares, quiet),
    Property: enter(isId, quiet),
    "Property:exit": leave(isId, quiet),
    JSXAttribute: enter(isSpoken, loud),
    "JSXAttribute:exit": leave(isSpoken, loud),
    JSXText: (node) => {
      // A unit after a number can be one letter: "+{late} d".
      if (LETTERS.test(node.value) || /^\s*\p{L}\s*$/u.test(node.value)) add(node, node.value);
    },
    Literal: (node) => {
      if (typeof node.value === "string") literal(node, node.value);
    },
    TemplateLiteral: (node) => {
      const text = node.quasis.map((each) => each.value.cooked).join("…");
      if (CODES.test(text) || FOR_DEVELOPERS.test(text)) return;
      const plain = node.quasis.map((each) => each.value.cooked).join(" ");
      // A sentence can also begin with a value: `${name} is hidden.` or `${name}, Continued`
      const sentence = node.quasis
        .slice(1)
        .some(({ value }) => /^ \p{L}+ \p{L}/u.test(value.cooked) || GLUED.test(value.cooked));
      if (!silent && LETTERS.test(plain) && (spoken || READS_LIKE_WORDS.test(text) || sentence))
        add(node, text);
    },
  }).visit(program);
  return found;
}

/** Files with English that nobody has to translate, by the reason. */
const NOT_WORDS = new Set([
  // Ids of kinds. Their words are in `containerKinds`.
  "shipping/src/lib/cargo.ts",
  // The format of a contact and of a Wi-Fi network inside a QR code, and the name of a code.
  "barcodes/src/lib/qr.ts",
  "barcodes/src/lib/reader.ts",
  // Fonts of the map service, and how it wants to be named. An app sets both with `source`.
  "maps/src/settings.tsx",
  "maps/src/streets/style.ts",
]);

// Name folders to check only them: `node scripts/check-words.mjs react/src/dialog`.
const only = process.argv.slice(2);
let wrong = 0;
for (const path of globSync("*/src/**/*.{ts,tsx}", { cwd: packages }).sort()) {
  const file = path.replaceAll("\\", "/");
  if (/(?:^|\/)(?:words|[\w-]+\.words)\.ts$/.test(file)) continue;
  if (only.length > 0 && !only.some((each) => file.includes(each))) continue;
  if (NOT_WORDS.has(file)) continue;
  for (const { line, text } of wordsIn(file, readFileSync(`${packages}/${file}`, "utf8"))) {
    wrong += 1;
    console.error(`packages/${file}:${line}  ${text}`);
  }
}
if (wrong) {
  console.error("\nPut these words in the `words.ts` of the part, and read them with useWords.");
  process.exit(1);
}
