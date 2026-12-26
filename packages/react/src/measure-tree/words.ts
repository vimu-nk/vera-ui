export const measureTreeWords = {
  // Read out for the sign between two parts.
  plus: "plus",
  minus: "minus",
  times: "times",
  dividedBy: "divided by",

  noData: "No data yet",
  /** In place of a trend, when there is nothing to compare with. */
  new: "New",
  partsOf: (measure: string) => `Parts of ${measure}`,
};
