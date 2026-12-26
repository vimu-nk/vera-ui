export const fileListWords = {
  empty: "No files yet.",
  /** Read out after a link that leaves the page. */
  newTab: "(opens in a new tab)",
  download: (file: string) => `Download ${file}`,
  remove: "Remove",
  removeFile: (file: string) => `Remove ${file}`,
  removeTitle: "Remove This File?",
  /** Read out after a change. */
  wasRemoved: (file: string) => `${file} removed.`,
};
