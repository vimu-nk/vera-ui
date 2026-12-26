export const selectPanelWords = {
  searchPlaceholder: "Search",
  /** Names the search box for screen readers. */
  searchIn: (list: string) => `Search ${list}`,
  searching: "Searching…",
  noMatches: "Nothing matches.",
  /** The button that unchecks everything: "Clear 3". */
  clear: (count: string) => `Clear ${count}`,
};
