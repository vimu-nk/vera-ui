const dayCount = (days: number) => `${days} ${days === 1 ? "day" : "days"}`;

export const ganttChartWords = {
  // How far it is zoomed in.
  days: "Days",
  weeks: "Weeks",
  months: "Months",

  /** Above the names. */
  task: "Task",
  empty: "No Tasks Yet",
  emptyText: "Tasks show up here once they have a start and an end.",
  criticalPath: "Critical Path",
  criticalPathHint: "The tasks that decide the end date",
  /** Beside a task in the list on a phone. */
  onCriticalPath: "Critical path",
  fold: (task: string) => `Fold ${task}`,
  unfold: (task: string) => `Unfold ${task}`,

  // What a move would do.
  startsBefore: (tasks: readonly string[]) => `Starts before ${tasks.join(" and ")} finishes`,
  planEndsLater: (days: number, date: string) =>
    `The plan ends ${dayCount(days)} later, on ${date}`,
  planEndsEarlier: (days: number, date: string) =>
    `The plan ends ${dayCount(days)} earlier, on ${date}`,

  // The details of a task.
  done: "Done",
  work: (days: number) => `${dayCount(days)} of work`,
  endsLater: (days: number, planned: string) =>
    `Ends ${dayCount(days)} later than planned, which was ${planned}.`,
  endsEarlier: (days: number, planned: string) =>
    `Ends ${dayCount(days)} earlier than planned, which was ${planned}.`,
  waitsFor: (tasks: string) => `Waits for ${tasks}.`,
  finishBefore: (tasks: string) => `Must finish before ${tasks}.`,
  decidesEnd: "Decides the end date: a day later here is a day later for the whole plan.",
  canSlip: (days: number) => `Can slip ${dayCount(days)} before the end date moves.`,

  /** Small, after a bar that ends later than planned. */
  lateShort: (days: number) => `+${days} d`,

  // A bar, read out piece by piece.
  milestone: "milestone",
  critical: "on the critical path",
  phase: "phase",
  foldedPhase: "folded phase",
  isDone: (percent: number) => `${percent}% done`,
  isLate: (days: number) => `${dayCount(days)} later than planned`,
  isEarly: (tasks: readonly string[]) => `starts before ${tasks.join(" and ")} finishes`,

  // Moving with the keyboard, read out.
  pickedUp:
    "Picked up. Use the left and right arrow keys to move it by a day, Shift and the arrow keys to change its length, Space to put it down, Escape to leave it where it was.",
  /** `days` is "Dec 21 to Dec 24". */
  isNow: (task: string, days: string) => `${task} is now ${days}.`,
};
