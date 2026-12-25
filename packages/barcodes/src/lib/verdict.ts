import type { ScannedCode } from "./reader";

export type VerdictTone = "good" | "warn" | "bad";

/** What the app says about a scanned code. */
export interface ScanVerdict {
  /** `good` it counts, `warn` look again, `bad` it does not belong here. */
  tone: VerdictTone;
  /** A few words: "Drill Bits, 2 of 4", "Not on this list". */
  message: string;
}

/** Gets each scanned code. Give back a verdict and people see it on the picture at once. */
// biome-ignore lint/suspicious/noConfusingVoidType: most apps give nothing back
export type OnScan = (code: ScannedCode) => ScanVerdict | void | Promise<ScanVerdict | void>;

/** Asks the app about a code, and never leaves people without an answer. */
export async function judgeScan(code: ScannedCode, onScan: OnScan): Promise<ScanVerdict> {
  try {
    return (await onScan(code)) ?? { tone: "good", message: code.value };
  } catch {
    return { tone: "bad", message: "That could not be saved. Scan it again." };
  }
}
