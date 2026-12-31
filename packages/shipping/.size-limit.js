/** Size budgets in brotli-compressed kB, with Vera UI itself left out: apps already have it. */
const ignore = [
  "react",
  "react-dom",
  "@vera-ui/react",
  "@vera-ui/react/chart-kit",
  "@vera-ui/react/kit",
  "@vera-ui/maps",
];
const one = (name, limit) => ({
  name,
  path: "dist/index.js",
  import: `{ ${name} }`,
  limit,
  ignore,
});

export default [
  one("BayPlan", "9 kB"),
  one("VesselProfile", "9 kB"),
  one("ContainerTracking", "9 kB"),
  one("SpaceBySailing", "9 kB"),
  one("YardMap", "9 kB"),
  one("FreeTimeClock", "9 kB"),
  one("BerthPlan", "14 kB"),
  one("CranePlan", "14 kB"),
  one("VesselSchedule", "13 kB"),
  one("ScheduleRecovery", "11 kB"),
  one("CutOffTimes", "11 kB"),
  { name: "VesselMap", path: "dist/map.js", import: "{ VesselMap }", limit: "6 kB", ignore },
  { name: "All parts", path: "dist/index.js", import: "*", limit: "74 kB", ignore },
];
