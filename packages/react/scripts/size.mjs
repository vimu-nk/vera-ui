// Runs size-limit over .size-limit.js in batches: measuring 70 entries at once can exhaust memory.
import { spawnSync } from "node:child_process";
import entries from "../.size-limit.js";

const size = 8;
let failed = false;
for (let batch = 0; batch * size < entries.length; batch += 1) {
  // A shell, because on Windows pnpm is a .cmd file.
  const result = spawnSync("pnpm exec size-limit", {
    shell: true,
    stdio: "inherit",
    env: { ...process.env, VERA_SIZE_BATCH: String(batch), VERA_SIZE_BATCH_SIZE: String(size) },
  });
  if (result.status !== 0) failed = true;
}
process.exit(failed ? 1 : 0);
