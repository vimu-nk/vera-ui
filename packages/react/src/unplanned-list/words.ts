export const unplannedListWords = {
  label: "Not Planned Yet",
  /** Above the list of rows in the form. */
  resource: "Resource",
  empty: "Everything Has a Time",
  emptyText: "New work without a time shows up here.",

  // When it has to be done. `date` is "Wed Dec 23".
  due: (date: string) => `Due ${date}`,
  dueLate: (date: string) => `Due ${date}, late`,
  dueToday: "Due today",
  dueTomorrow: "Due tomorrow",

  // The way to a time.
  findTime: "Find a Time",
  findTimeFor: (item: string) => `Find a Time for ${item}`,
  freeTimes: "Free Times",
  looking: "Looking for free times",
  noFreeTime: "There is no free time in the next days.",
  today: "Today",
  tomorrow: "Tomorrow",
  soonest: "Soonest",
  chooseTime: "Choose a Time…",
  plan: "Plan",
  planNamed: (item: string) => `Plan ${item}`,

  /** Read out after a change. `place` is "Bay 2, Wednesday, December 23, 9:30 to 11:00 AM". */
  planned: (item: string, place: string) => `${item} is planned: ${place}.`,
};
