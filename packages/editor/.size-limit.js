/** Size budgets in brotli-compressed kB, with Vera UI itself left out: apps already have it. */
const ignore = ["react", "react-dom", "@vera-ui/react", "@vera-ui/react/kit"];
const one = (name, limit, path = "dist/index.js") => ({
  name,
  path,
  import: `{ ${name} }`,
  limit,
  ignore,
});

export default [
  one("RichTextView", "4 kB", "dist/view.js"),
  one("MessageBox", "165 kB"),
  one("RichTextEditor", "165 kB"),
  { name: "All parts", path: "dist/index.js", import: "*", limit: "170 kB", ignore },
];
