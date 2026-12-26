export const processDiagramWords = {
  // Read out after a step.
  done: "done",
  current: "now",
  ahead: "still to come",
  skipped: "not needed",
  stopped: "stopped",
  /** What comes after a step. */
  next: (steps: readonly string[]) => `then ${steps.join(", or ")}`,

  // The small line under a title.
  now: "Now",
  /** `time` is "2 hr ago", "Dec 18" or, for what is still to come, "in 2 hr". */
  since: (time: string) => (time.startsWith("in ") ? `In ${time.slice(3)}` : `Since ${time}`),
  stoppedHere: "Stopped here",
  notNeeded: "Not needed",

  // What a press on a step shows.
  isHere: (since?: string) => `The case is here now${since ? `, since ${since}` : ""}.`,
  stepNotNeeded: "This case doesn't need this step.",
  stoppedBecause: (reason?: string) => `Stopped here${reason ? `: ${reason}` : "."}`,
  /** In place of a name, when nobody is known. */
  wasDone: "Done",
};
