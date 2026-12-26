export const containerWords = {
  /** Read out after the title: ", 12 items". */
  items: (count: string) => `, ${count} items`,
  hasError: "Has an error",
  loading: "Loading",
  loadingNamed: (title: string) => `Loading ${title}`,
  failed: "This part couldn't load.",
  tryAgain: "Try Again",
};
