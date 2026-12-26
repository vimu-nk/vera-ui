export const draftPlanWords = {
  /** Names the bar for screen readers. */
  label: "Draft Plan",

  // The line in the bar: "Draft, 3 changes for 2 people".
  draft: "Draft",
  changes: (count: number) => `${count} ${count === 1 ? "change" : "changes"}`,
  forPeople: (people: number) => `for ${people} ${people === 1 ? "person" : "people"}`,
  toCheck: (problems: number) => `${problems} to check`,

  undo: "Undo",
  redo: "Redo",
  review: "Review",
  publish: "Publish",
  publishFailed: "The plan couldn't be published. Your draft is still here.",

  discard: "Discard",
  discardTitle: "Discard This Draft?",
  discardText: "Everything goes back to the live plan.",

  // The list of changes.
  whatChanges: "What Changes",
  /** Where something was that is new on the plan. */
  notPlanned: "Not planned",
  /** Read out between the old and the new place. */
  to: "to",
  affects: (people: string) => `Affects ${people}`,
  putBack: "Put Back",
  putBackNamed: (item: string) => `Put Back ${item}`,

  // Read out after a change.
  undone: "Undone.",
  redone: "Done again.",
};
