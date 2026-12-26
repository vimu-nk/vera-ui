export const alertListWords = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",

  // The three lists, with how many are in each.
  view: "View",
  open: (count: number) => `Open ${count}`,
  mine: (count: number) => `Mine ${count}`,
  snoozed: (count: number) => `Snoozed ${count}`,

  /** The button that brings in what came while someone was busy. */
  newAlerts: (count: number) => (count === 1 ? "1 New Alert" : `${count} New Alerts`),

  // When a list is empty.
  allQuiet: "All Quiet",
  allQuietText: "There are no open alerts.",
  nothingTaken: "Nothing Taken",
  nothingTakenText: "Alerts you take show up here.",
  nothingSnoozed: "Nothing Snoozed",
  nothingSnoozedText: "Snoozed alerts wait here until their time.",

  // What people do with one.
  take: "Take",
  takeOver: "Take Over",
  giveBack: "Give Back",
  giveBackNamed: (alert: string) => `Give Back ${alert}`,
  snooze: "Snooze",
  snoozeNamed: (alert: string) => `Snooze ${alert}`,
  wakeUp: "Wake Up",
  passOn: "Pass On",
  passOnNamed: (alert: string) => `Pass On ${alert}`,
  passOnTo: "Pass On To",
  minutes: (count: number) => `${count} Minutes`,
  hours: (count: number) => `${count} ${count === 1 ? "Hour" : "Hours"}`,
  untilTomorrow: (time: string) => `Until Tomorrow, ${time}`,

  // Beside one.
  you: "You",
  yours: "Yours",
  takenBy: (person: string) => `Taken by ${person}`,
  quietUntil: (time: string) => `Quiet until ${time}`,
  back: "Back from snooze",
  related: (count: number) => `${count} Related`,

  // When a change couldn't be saved.
  asItWas: (alert: string) => `${alert} is as it was`,
  dismiss: "Dismiss",

  // What screen readers hear.
  arrived: (severity: string, alert: string, source: string | undefined, more: number) =>
    `${severity} alert: ${alert}${source ? `, ${source}` : ""}.${more > 0 ? ` And ${more} more.` : ""}`,
  isYours: (alert: string) => `${alert}: yours now.`,
  isOpen: (alert: string) => `${alert}: open again.`,
  isQuiet: (alert: string, time: string) => `${alert}: quiet until ${time}.`,
  isBack: (alert: string) => `${alert}: back in the list.`,
  isPassedOn: (alert: string, person: string) => `${alert}: passed on to ${person}.`,
};
