/** Size budgets in brotli-compressed kB, with Vera UI itself left out: apps already have it. */
const ignore = [
  "react",
  "react-dom",
  "@vera-ui/react",
  "@vera-ui/react/kit",
  "@rive-app/canvas-lite",
];

/** Rive itself (about 60 kB and a 390 kB engine file) loads later, when an animation comes near the screen. */
export default [
  {
    name: "AnimatedScene",
    path: "dist/scenes.js",
    import: "{ AnimatedScene }",
    limit: "3 kB",
    ignore,
  },
  { name: "RivePlayer", path: "dist/index.js", import: "{ RivePlayer }", limit: "5 kB", ignore },
  { name: "All parts", path: "dist/index.js", import: "*", limit: "7 kB", ignore },
];
