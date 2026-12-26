const ORDINALS: Record<string, string> = { one: "st", two: "nd", few: "rd", other: "th" };
const ordinal = (n: number) =>
  `${n}${ORDINALS[new Intl.PluralRules("en", { type: "ordinal" }).select(n)]}`;
const NTH: Record<number, string> = {
  1: "first",
  2: "second",
  3: "third",
  4: "fourth",
  [-1]: "last",
};

/** The sentence that says when something comes back. */
export const repeatWords = {
  everyDay: "Every day",
  everyWeekday: "Every weekday",
  days: (every: number) => (every === 1 ? "Every day" : `Every ${every} days`),
  weeks: (every: number) => (every === 1 ? "Every week" : `Every ${every} weeks`),
  months: (every: number) => (every === 1 ? "Every month" : `Every ${every} months`),
  years: (every: number) => (every === 1 ? "Every year" : `Every ${every} years`),

  // On which day. Also a choice of its own, which then starts with a capital letter.
  /** "on Monday and Thursday" or "on December 23". */
  on: (days: string) => `on ${days}`,
  /** The day of the month: "on the 23rd". */
  onDate: (date: number) => `on the ${ordinal(date)}`,
  /** `nth` is 1 to 4, or -1 for the last one. There is a month when it is once a year. */
  onWeekday: (nth: number, weekday: string, month?: string) =>
    `on the ${NTH[nth]} ${weekday}${month ? ` of ${month}` : ""}`,
  onLastDay: (month?: string) => `on the last day${month ? ` of ${month}` : ""}`,

  // The parts together: "Every 2 weeks on Monday", then "..., until June 30, 2027".
  together: (every: string, on: string) => `${every} ${on}`,
  until: (repeats: string, day: string) => `${repeats}, until ${day}`,
  times: (repeats: string, times: number) =>
    `${repeats}, ${times === 1 ? "once" : `${times} times`}`,
};

export const repeatPickerWords = {
  /** Names the list, when the app doesn't. */
  label: "Repeats",
  never: "Does Not Repeat",
  custom: "Custom",
  /** Names the settings under it for screen readers. */
  customFor: (label: string) => `${label}, Custom`,

  // Every [2] [Weeks]
  every: "Every",
  howMany: "How Many",
  units: "Days, Weeks, Months or Years",
  day: (every: number) => (every === 1 ? "Day" : "Days"),
  week: (every: number) => (every === 1 ? "Week" : "Weeks"),
  month: (every: number) => (every === 1 ? "Month" : "Months"),
  year: (every: number) => (every === 1 ? "Year" : "Years"),
  on: "On",

  ends: "Ends",
  neverEnds: "Never Ends",
  untilDay: "Until a Day",
  someTimes: "A Number of Times",
  lastDay: "Last Day",
  numberOfTimes: "Number of Times",
  /** After the number. */
  times: "times",

  // The next days, under the settings.
  next: (days: string) => `Next: ${days}`,
  andSoOn: (days: string) => `${days} and so on`,
  noDays: "It never happens this way. Choose a later last day.",
};

/** The question what a change to something that repeats is for. */
export const repeatScopeWords = {
  changeTitle: (title: string) => `Change ${title}`,
  deleteTitle: (title: string) => `Delete ${title}`,
  description: "This one comes back on other days too.",
  whatToChange: "What to Change",
  whatToDelete: "What to Delete",
  onlyThis: "Only This One",
  following: "This One and All That Follow",
  all: "All of Them",
  allDescription: "Also the ones that have been.",
  cancel: "Cancel",
  change: "Change",
  delete: "Delete",
};
