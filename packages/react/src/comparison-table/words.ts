export const comparisonTableWords = {
  add: "Add Another",
  remove: (item: string) => `Remove ${item}`,
  onlyDifferences: "Show Only Differences",
  allSame: "Everything is the same",
  different: (facts: number, of: number) =>
    `${facts} of ${of} ${of === 1 ? "fact differs" : "facts differ"}`,
  /** In place of the table, when only differences show. */
  nothingDiffers:
    "These are the same in every fact. Turn off Show Only Differences to see them all.",
  /** Names the area that scrolls, for screen readers. */
  scrollable: (label: string) => `${label}, Scrollable`,
  about: (fact: string) => `About ${fact}`,

  // Read out after a fact, and after the best value.
  differs: "(differs)",
  best: "(best)",
  /** Read out after a change. */
  wasRemoved: (item: string, left: number) => `${item} removed. Comparing ${left}.`,
};
