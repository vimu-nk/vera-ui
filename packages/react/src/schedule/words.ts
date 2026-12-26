/** Times and days, in every schedule and calendar. */
export const clockWords = {
  // How long something takes.
  days: (days: number) => `${days} ${days === 1 ? "day" : "days"}`,
  hours: (hours: number) => `${hours} h`,
  minutes: (minutes: number) => `${minutes} min`,
  hoursAndMinutes: (hours: number, minutes: number) => `${hours} h ${minutes} min`,

  /** Between two times or two days: "9:30 to 11:00 AM". */
  to: (first: string, last: string) => `${first} to ${last}`,
  allDay: (day: string) => `${day}, all day`,

  // Read out after something on a schedule.
  started: "started",
  locked: "locked",
};

/** What every schedule, calendar and plan says while people move things. */
export const scheduleWords = {
  // The line on top.
  today: "Today",
  previousDay: "Previous Day",
  previousDays: (days: number) => `Previous ${days} Days`,
  previousWeek: "Previous Week",
  previousTwoWeeks: "Previous Two Weeks",
  previousMonth: "Previous Month",
  nextDay: "Next Day",
  nextDays: (days: number) => `Next ${days} Days`,
  nextWeek: "Next Week",
  nextTwoWeeks: "Next Two Weeks",
  nextMonth: "Next Month",
  view: "View",
  day: "Day",
  week: "Week",
  month: "Month",
  agenda: "Agenda",

  // What is wrong with a place.
  overlaps: (titles: string, more = 0) =>
    `Overlaps ${titles}${more > 0 ? ` and ${more} more` : ""}`,
  noRoom: (title: string, more: number) =>
    `${title}${more > 0 ? ` and ${more} more` : ""} can't make room`,
  outsideHours: "Outside working hours",
  // What makes room.
  movesAlong: (title: string) => `${title} moves along`,
  othersMoveAlong: (others: number) => `${others} others move along`,
  moveAlong: (count: number) => `${count} move along`,

  // When a change couldn't be saved.
  notSaved: "This couldn't be saved. Try again in a moment.",
  isBack: (title: string) => `${title} is back where it was`,
  dismiss: "Dismiss",

  // Moving with the keyboard, read out.
  help: "Press Enter for details, or Space to pick it up and move it with the arrow keys.",
  helpReadOnly: "Press Enter for details.",
  pickedUp:
    "Picked up. Use the arrow keys to move it, Shift and the arrow keys to change its length, Space to put it down, Escape to leave it where it was.",
  /** The same, for things that have no length. */
  pickedUpToMove:
    "Picked up. Use the arrow keys to move it, Space to put it down, Escape to leave it where it was.",
  cantMove: (title: string) => `${title} can't be moved.`,
  stays: (title: string) => `${title} stays where it was.`,
  notMoved: (reasons: string) => `Not moved. ${reasons}.`,
  cantGoHere: (reasons: string) => `It can't go here. ${reasons}.`,

  // The details of something, and the form that moves it.
  moveNamed: (title: string) => `Move ${title}`,
  moveTo: "Move To…",
  move: "Move",
  cancel: "Cancel",
  isLocked: "Locked, so it can't be moved.",
  // `time` is "30 min", `planned` is "9:30 to 11:00 AM".
  later: (time: string, planned: string) => `${time} later than planned, which was ${planned}`,
  earlier: (time: string, planned: string) => `${time} earlier than planned, which was ${planned}`,
  travelBefore: (time: string) => `${time} travel before`,
  travelAfter: (time: string) => `${time} travel after`,
  row: "Row",
  starts: "Starts",
  ends: "Ends",
  endBeforeStart: "The end is before the start.",
  takes: (time: string) => `Takes ${time}`,
};
