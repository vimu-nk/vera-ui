export const floorPlanWords = {
  // What a place can be.
  free: "Free",
  partly: "Partly Free",
  taken: "Taken",
  mine: "Yours",
  closed: "Closed",
  /** Names the list that explains the colors. */
  key: "Key",

  // The line on top. `time` is "11:30 AM".
  floor: "Floor",
  day: "Day",
  howLong: "How Long",
  wholeDay: "Whole day",
  time: "Time",
  unit: "places",
  freeOf: (free: number | string, all: number, unit: string) => `${free} of ${all} ${unit} free`,
  plan: "Plan",
  list: "List",

  empty: "No Floor Plan Yet",
  emptyText: "Places show up here once there is a drawing.",

  // On a place, and read out for it.
  freeUntil: (time: string) => `Free until ${time}`,
  freeFrom: (times: string) => `Free ${times}`,
  takenUntil: (who: string, time: string) => `${who}, until ${time}`,
  seats: (seats: number) => `${seats} ${seats === 1 ? "seat" : "seats"}`,
  /** Read out after a number that stands beside a picture. */
  seatsUnit: "seats",
  closedBecause: (reason: string) => `closed: ${reason}`,
  until: (time: string) => `until ${time}`,

  // The details of a place.
  today: "Today",
  tomorrow: "Tomorrow",
  you: "You",
  freeAllDay: "Free all day.",
  /** The button that books. The time comes after it. */
  book: "Book",
  /** In an empty list. `what` is "Employee". */
  choose: (what: string) => `Choose ${/^[aeiou]/i.test(what) ? "an" : "a"} ${what}`,
  giveBack: "Give Back",

  // Read out after a change, and shown when it couldn't be saved.
  booked: (place: string, times: string) => `${place} is booked, ${times}.`,
  notBooked: (place: string) => `${place} wasn't booked.`,
  givenBack: (place: string) => `${place} is free again.`,
  stillYours: (place: string) => `${place} is still yours.`,
};
