export const scorecardWords = {
  // The verdicts.
  onTarget: "On Target",
  close: "Close",
  behind: "Behind",
  noData: "No Data",
  // The same, for a limit to stay under.
  withinLimit: "Within Limit",
  justOver: "Just Over",
  overLimit: "Over Limit",

  // On top: "9 of 12 on target".
  count: (count: number, of: number) => `${count} of ${of}`,
  areOnTarget: (count: string) => `${count} on target`,

  // The columns.
  measure: "Measure",
  actual: "Actual",
  target: "Target",
  change: "Change",
  history: "History",
  status: "Status",

  atMost: (limit: string) => `at most ${limit}`,
  /** On a phone, where there are no columns. */
  targetOf: (target: string) => `target ${target}`,
  noDataYet: "No data yet",
  /** In place of a change, when there is nothing to compare with. */
  new: "New",
  /** What a change from 93% to 94% is counted in. */
  points: "points",
};
