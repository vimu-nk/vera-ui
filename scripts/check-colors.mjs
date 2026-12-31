// Colors can be too faint to see and too harsh to look at all day. This measures both, straight from
// the token files: every pair has a lowest contrast, and dark and large areas also have a highest.
import { readFileSync } from "node:fs";

const SRC = new URL("../packages/tokens/src/", import.meta.url);
const read = (file) => JSON.parse(readFileSync(new URL(`${file}.tokens.json`, SRC), "utf8"));

/** Every color of a file by its name, such as `color.layer.01`. */
function colors(node, path = [], found = {}) {
  for (const [key, value] of Object.entries(node)) {
    if (key === "$value") found[path.join(".")] = value;
    else if (key === "$root") colors(value, path, found);
    else if (!key.startsWith("$") && typeof value === "object")
      colors(value, [...path, key], found);
  }
  return found;
}

const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

function luminance({ colorSpace, components: [x, y, z] }) {
  let rgb = [x, y, z].map(linear);
  if (colorSpace === "oklch") {
    const a = y * Math.cos((z * Math.PI) / 180);
    const b = y * Math.sin((z * Math.PI) / 180);
    const l = (x + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (x - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (x - 0.0894841775 * a - 1.291485548 * b) ** 3;
    rgb = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ].map((v) => Math.min(Math.max(v, 0), 1));
  } else if (colorSpace !== "srgb") throw new Error(`No way to measure ${colorSpace}`);
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

const problems = [];
let measured = 0;

function check(theme, files) {
  const all = Object.assign({}, ...files.map((file) => colors(read(file))));
  const value = (name) => {
    const found = all[`color.${name}`];
    if (!found) throw new Error(`${theme} has no color.${name}`);
    return typeof found === "string" ? value(found.slice("{color.".length, -1)) : found;
  };
  const contrast = (one, other) => {
    const [dark, light] = [luminance(value(one)), luminance(value(other))].sort((a, b) => a - b);
    return (light + 0.05) / (dark + 0.05);
  };
  const pair = (one, other, least, most = 21) => {
    measured += 1;
    const ratio = contrast(one, other);
    const wrong = ratio < least ? `at least ${least}` : ratio > most ? `at most ${most}` : null;
    if (wrong)
      problems.push(`${theme}: ${one} on ${other} has ${ratio.toFixed(2)} to 1, not ${wrong}`);
  };

  const dark = theme !== "light";
  const surfaces = ["background", "layer.01", "layer.02", "layer.01.hover", "layer.overlay"];
  for (const surface of [...surfaces, "field.01"]) {
    // Black and white together shimmer, so the strongest text in dark stops before that.
    pair("text.primary", surface, 7, dark ? 16 : 21);
    for (const text of ["secondary", "helper", "placeholder", "error"])
      pair(`text.${text}`, surface, 4.5);
    pair("link.primary", surface, 4.5);
    for (const icon of ["icon.primary", "icon.secondary", "icon.interactive", "focus"])
      pair(icon, surface, 3);
  }
  for (const text of ["text.primary", "text.secondary", "text.selected", "link.primary"])
    for (const surface of ["layer.01.selected", "layer.01.selected-hover"])
      pair(text, surface, 4.5);
  pair("text.helper", "layer.01.selected", 4.5);
  pair("text.helper", "highlight", 4.5);
  // A word that was searched for, also in a chosen row.
  pair("text.primary", "search-match", 4.5);
  pair("search-match", "layer.01.selected", 1.15);
  // The needle, and a chosen row that is there and does not shine.
  pair("interactive", "layer.01.selected", 3);
  pair("layer.01.selected", "layer.01", 1.1, 1.25);
  const card = "layer.01";
  // The line above a group of rows. In light the rule under it does the work.
  for (const step of ["", ".hover"]) pair("text.secondary", `layer.group${step}`, 4.5);
  pair("layer.group", card, dark ? 1.15 : 1.05, 1.5);

  // People find a field by its edge, so it needs 3 to 1. Much more strains the eyes, so only those who
  // ask their device for more contrast get more, and 3 to 1 on every other edge too.
  const more = theme.includes("contrast");
  for (const surface of ["field.01", "field.01.hover", card])
    pair("border.field", surface, 3, more ? 21 : 4.5);
  if (more)
    for (const edge of ["subtle.01", "subtle.02", "strong.01", "control"])
      pair(`border.${edge}`, card, 3);

  for (const step of ["", ".hover", ".active"]) {
    pair("text.primary", `layer.control${step}`, 4.5);
    pair("text.on-color", `interactive${step}`, 4.5);
  }
  for (const tone of ["danger", "warning", "success", "info", "discovery", "neutral"]) {
    pair(`support.${tone}.label.text`, `support.${tone}.label.bg`, 4.5);
    pair(`support.${tone}.text`, card, 4.5);
    pair(`support.${tone}.icon`, card, 3);
  }

  for (const tone of ["danger", "success", "neutral"])
    pair(`support.${tone}.trend.text`, `support.${tone}.trend.bg`, 4.5);

  // A key in a keyboard shortcut.
  pair("text.primary", "support.neutral.label.bg", 7);

  // Large areas: soft, so never close to white in dark, and never close to black in light.
  const largest = dark ? 5 : 7;
  for (const name of Object.keys(all)) {
    const [, group, color, part] = name.split(".");
    if (group !== "accent" || part !== "solid") continue;
    pair("text.on-color", `accent.${color}.solid`, 4.5);
    pair(`accent.${color}.solid`, card, 1.2, largest);
    pair(`accent.${color}.text`, `accent.${color}.subtle`, 4.5);
  }
  for (const kind of ["sequential", "diverging"])
    for (let step = 1; step <= 7; step += 1) {
      pair(`chart.${kind}-text.0${step}`, `chart.${kind}.0${step}`, 4.5);
      pair(`chart.${kind}.0${step}`, card, 1, largest);
    }
  for (let step = 2; step <= 7; step += 1)
    if (
      contrast(`chart.sequential.0${step}`, card) <= contrast(`chart.sequential.0${step - 1}`, card)
    )
      problems.push(`${theme}: chart.sequential.0${step} is no stronger than the step before it`);
  for (let mark = 1; mark <= 8; mark += 1) {
    pair(`chart.categorical.0${mark}`, card, 3, 10);
    pair(`chart.line.0${mark}`, card, 3, 13);
    // Bars behind a line are mixed in CSS, and come out like this color.
    pair(`chart.line.0${mark}`, "accent.blue.border", 3);
  }
}

const DARK = ["color", "theme-dark"];
check("light", ["color", "theme-light"]);
check("dark", DARK);
check("dark, more contrast", [...DARK, "theme-dark-contrast"]);

for (const problem of problems) console.error(problem);
if (problems.length) process.exit(1);
console.log(`${measured} pairs of colors are neither too faint nor too harsh.`);
