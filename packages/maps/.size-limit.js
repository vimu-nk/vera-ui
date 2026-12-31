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
  one("MapView", "42 kB"),
  one("MapWithList", "44 kB"),
  one("JourneyPlayback", "49 kB"),
  one("LocationPicker", "44 kB"),
  one("AreaEditor", "45 kB"),
  { name: "All parts", path: "dist/index.js", import: "*", limit: "57 kB", ignore },
];
