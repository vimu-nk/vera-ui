export const viewSwitcherWords = {
  /** Names the choice for screen readers. */
  label: "View",
  /** What the rows are, for one and for more. */
  noun: ["row", "rows"] as readonly [string, string],
  /** Read out after a change: "Board, 24 orders." */
  shown: (view: string, count: number, noun: string) => `${view}, ${count} ${noun}.`,
  clearFilters: "Clear Filters",
};
