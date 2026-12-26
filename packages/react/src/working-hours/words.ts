export const workingHoursWords = {
  /** Names it for screen readers. */
  label: "Working Hours",
  closed: "Closed",
  open: "Open",
  openOn: (date: string) => `Open on ${date}`,

  // The two times of a day. `part` is given when a break splits the day.
  opens: (day: string, part?: number) => `${day}, Opens${part ? `, Part ${part}` : ""}`,
  closes: (day: string, part?: number) => `${day}, Closes${part ? `, Part ${part}` : ""}`,
  /** Between the two times. */
  to: "to",
  addBreak: (day: string) => `Add Break, ${day}`,
  removePart: (part: number) => `Remove Part ${part}`,
  copy: (day: string) => `Copy ${day} to All Open Days`,
  copied: (day: string) => `${day}'s hours are now on every open day.`,

  endBeforeStart: "The end is before the start.",
  overlap: "These times overlap.",

  // Holidays and other special days.
  special: "Holidays and Other Hours",
  nameOf: (date: string) => `Name of ${date}`,
  namePlaceholder: "Such as New Year's Day",
  remove: (day: string) => `Remove ${day}`,
  addDay: "Add Day",
  dayToAdd: "Day to Add",
  cancel: "Cancel",

  // At the bottom: "40 h in a normal week".
  hours: (hours: string) => `${hours} h`,
  inWeek: (hours: string) => `${hours} in a normal week`,
};
