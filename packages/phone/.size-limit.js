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
  one("CountryPicker", "68 kB"),
  one("PhoneNumber", "30 kB"),
  one("PhoneInput", "80 kB"),
  one("PhoneVerification", "88 kB"),
  { name: "All parts", path: "dist/index.js", import: "*", limit: "88 kB", ignore },
];
