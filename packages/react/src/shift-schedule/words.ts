export const shiftScheduleWords = {
  person: "Employee",
  /** A shift without a name. */
  shift: "Shift",
  openShifts: "Open Shifts",
  /** Beside the open shifts of the week. */
  toFill: (shifts: number) => `${shifts || "None"} to fill`,
  /** The times of a shift that ends on the next day. */
  nextDay: (times: string) => `${times} the next day`,

  // Under a name: "32 of 40 h, 8 h left".
  hours: (hours: number | string) => `${hours} h`,
  ofContract: (hours: string, contract: number) => `${hours} of ${contract} h`,
  hoursLeft: (hours: number) => `${hours} h left`,

  // Under a day: "3 of 4, 1 short".
  cover: (has: number, needed: number) => `${has} of ${needed}`,
  short: (people: number) => `${people} short`,
  extra: (people: number) => `${people} extra`,
  covered: "Covered",

  // The buttons and the brush above the table.
  copyLastWeek: "Copy Last Week",
  paint: "Paint",
  paintLabel: "Paint Shifts",
  clear: "Clear",
  pressToFill: "Press the days to fill them.",
  pressToClear: "Press the days to clear them.",
  done: "Done",

  // The details of a shift.
  addShift: "Add Shift",
  /** `cell` is "Grace Lee, Wednesday, December 23". */
  addShiftTo: (cell: string, leave?: string) =>
    `Add Shift, ${cell}${leave ? `, on ${leave.toLowerCase()}` : ""}`,
  nobody: "Nobody Yet",
  day: "Day",
  starts: "Starts",
  to: "to",
  ends: "Ends",
  remove: "Remove",
  save: "Save",

  // What is wrong with a shift.
  onLeave: (leave: string) => `On ${leave.toLowerCase()}`,
  overlaps: "Overlaps another shift",
  shortRest: (hours: number, needed: number) => `Only ${hours} h rest, ${needed} h needed`,

  // What couldn't be saved, when it is more than one shift.
  theDay: "The day",
  lastWeek: "Last week",

  // What screen readers hear.
  help: "Press Enter for details, Space to pick it up and move it with the arrow keys, or Delete to remove it.",
  off: "Off",
  noOpenShifts: "No open shifts",
  added: (shift: string, person: string, day: string) => `${shift} for ${person} on ${day}.`,
  moved: (shift: string, person: string, day: string) =>
    `${shift} is now with ${person} on ${day}.`,
  removed: (shift: string) => `${shift} removed.`,
  copied: (shifts: number, left: number) =>
    `${shifts} shifts copied.${left > 0 ? ` ${left} left out, because of leave or another shift.` : ""}`,
};
