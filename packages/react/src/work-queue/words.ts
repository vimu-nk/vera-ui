export const workQueueWords = {
  left: (count: string, queue: string) => `${count} left in ${queue}`,
  next: (item: string) => `Next: ${item}`,
  skip: "Skip",
  snooze: "Snooze",
  passOn: "Pass On",
  undo: "Undo",

  // What happened to one, on the card and beside Undo.
  snoozed: "Snoozed",
  passedOn: (person: string) => `Passed on to ${person}`,

  failed: "This didn't go through. Try again in a moment.",
  undoFailed: "This couldn't be undone.",

  // At the end.
  nothing: "There's nothing waiting for you right now.",
  /** `outcomes` is "4 approved, 1 declined". */
  allDone: (count: number, minutes: number, outcomes: string) =>
    `You went through ${count} ${minutes < 1 ? "in under a minute" : `in ${minutes} min`}: ${outcomes}.`,

  // Read out after a change. `outcome` is "Approved".
  done: (item: string, outcome: string, left: number) => `${item}: ${outcome}. ${left} left.`,
  isBack: (item: string) => `${item} is back.`,
};
