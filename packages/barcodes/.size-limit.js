/** Size budgets in brotli-compressed kB, with Vera UI itself left out: apps already have it. */
const ignore = ["react", "react-dom", "@vera-ui/react", "@vera-ui/react/kit", "zxing-wasm/reader"];
const one = (name, limit) => ({
  name,
  path: "dist/index.js",
  import: `{ ${name} }`,
  limit,
  ignore,
});

/** QR codes have their own small encoder. The others share one for nine kinds of code. The reader (about 410 kB) loads later, and only when a scanner opens. */
export default [
  one("QrCode", "10 kB"),
  one("Barcode", "87 kB"),
  one("LabelSheet", "91 kB"),
  one("CodeScanner", "20 kB"),
  one("ScanField", "20 kB"),
  one("ScanList, useScanList", "20 kB"),
  { name: "All parts", path: "dist/index.js", import: "*", limit: "113 kB", ignore },
];
