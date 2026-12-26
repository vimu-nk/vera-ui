/** Size budgets in brotli-compressed kB, with Vera UI itself left out: apps already have it. */
const vera = ["react", "react-dom", "@vera-ui/react", "@vera-ui/react/kit"];
/** The flags are a file of their own, downloaded only when a part shows them. Measured at the end. */
const ignore = [...vera, "country-flag-icons/react/3x2"];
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
  {
    name: "All flags, on request",
    path: "node_modules/country-flag-icons/react/3x2/index.js",
    import: "*",
    limit: "45 kB",
    ignore: vera,
  },
];
