// The two halves of the build have to agree on the names of files. If they don't, the website has
// no styles, so the build fails and the version before stays online.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../dist/client", import.meta.url));
const html = readFileSync(`${root}/index.html`, "utf8");
const named = new Set(html.match(/\/assets\/[\w./-]+\.(?:js|css)/g));
const missing = [...named].filter((file) => !existsSync(root + file));
if (!named.size || missing.length) {
  console.error(
    `The home page asks for files that don't exist: ${missing.join(", ") || "no files"}`,
  );
  process.exit(1);
}
