export const resourceScheduleWords = {
  resource: "Resource",
  add: "Add",
  allDay: "All day",

  // When there is nothing to show. `resource` is "Vehicle".
  empty: (resource: string) => `No ${resource}s to Show`,
  emptyText: "Add one, or change the filters.",

  // The list on a phone.
  every: (resource: string) => `Every ${resource}`,
  nothingPlanned: "Nothing Planned",
  nothingPlannedText: "There is nothing on this day.",

  /** Read out after a change. `along` is how many made room. */
  isNow: (item: string, row: string, when: string, along: number) =>
    `${item} is now on ${row}, ${when}.${along > 0 ? ` ${along} moved along.` : ""}`,
};
