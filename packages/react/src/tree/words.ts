export const treeWords = {
  noMatches: "Nothing matches.",
  failed: "Couldn't load. Try again",

  // Read out when a branch opens.
  loaded: (branch: string, items: number) =>
    `${branch}, ${items} ${items === 1 ? "item" : "items"}.`,
  notLoaded: (branch: string) => `${branch} couldn't load.`,
};
