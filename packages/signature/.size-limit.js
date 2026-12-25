/** Size budgets in brotli-compressed kB, with Vera UI itself left out: apps already have it. */
const ignore = ["react", "react-dom", "@vera-ui/react", "@vera-ui/react/kit"];
const one = (name, limit) => ({
  name,
  path: "dist/index.js",
  import: `{ ${name} }`,
  limit,
  ignore,
});

export default [
  one("SignaturePad", "10 kB"),
  one("SignatureField", "10 kB"),
  one("SignOff", "12 kB"),
  one("SignedRecord", "8 kB"),
  { name: "All parts", path: "dist/index.js", import: "*", limit: "14 kB", ignore },
];
