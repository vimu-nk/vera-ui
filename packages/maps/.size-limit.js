/** Size budgets in brotli-compressed kB, with Vera UI itself left out: apps already have it. */
const ignore = [
  "react",
  "react-dom",
  "@vera-ui/react",
  "@vera-ui/react/kit",
  "maplibre-gl",
  "./land-fine.js",
];
const one = (name, limit) => ({
  name,
  path: "dist/index.js",
  import: `{ ${name} }`,
  limit,
  ignore,
});

/** The finer coast lines and the street engine load later, and only where they are needed. */
export default [
  one("MapView", "35 kB"),
  one("MapWithList", "37 kB"),
  one("JourneyPlayback", "42 kB"),
  one("LocationPicker", "37 kB"),
  { name: "All parts", path: "dist/index.js", import: "*", limit: "46 kB", ignore },
];
