export const setupChecklistWords = {
  progress: (done: number | string, of: number) => `${done} of ${of} done`,
  /** While it is folded away. */
  next: (progress: string, task: string) => `${progress}. Next: ${task}`,
  everythingDone: "Everything is done.",
  foldAway: "Fold Away",
  allSet: "You're all set. Well done.",
  closeForGood: "Close for Good",
  optional: "Optional",
  /** Read out after a task. */
  isDone: "done",
  /** Read out when a task gets done. */
  finished: (task: string, done: number, of: number) => `${task}: done. ${done} of ${of} finished.`,
};
