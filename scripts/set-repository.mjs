// Writes the public address of the code into every package: `node scripts/set-repository.mjs owner/name`.
// npm only trusts a release from GitHub when `repository` names exactly that repository.
import { globSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const [slug, website] = process.argv.slice(2);
if (!/^[\w.-]+\/[\w.-]+$/.test(slug ?? "")) {
  console.error(
    "Say which repository: node scripts/set-repository.mjs owner/name [website address]",
  );
  process.exit(1);
}
const root = fileURLToPath(new URL("..", import.meta.url));
const github = `https://github.com/${slug}`;
for (const file of globSync("packages/*/package.json", { cwd: root })) {
  const { license, homepage, repository, bugs, ...rest } = JSON.parse(
    readFileSync(`${root}/${file}`, "utf8"),
  );
  const { name, version, description, ...others } = rest;
  const next = {
    name,
    version,
    description,
    license,
    homepage: website ?? homepage ?? `${github}#readme`,
    repository: {
      type: "git",
      url: `git+${github}.git`,
      directory: dirname(file).replaceAll("\\", "/"),
    },
    bugs: `${github}/issues`,
    ...others,
  };
  writeFileSync(`${root}/${file}`, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`${name}: ${github}`);
}
