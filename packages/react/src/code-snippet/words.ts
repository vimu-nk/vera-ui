export const codeSnippetWords = {
  copy: "Copy Code",
  /** Copies an ID or a key inside a sentence. */
  copyThis: (code: string) => `Copy ${code}`,
  /** Names it for screen readers, when it has no title. */
  code: "Code",
  /** Read out before a line that is marked. */
  markedLine: "Marked line:",
  showLess: "Show Less",
  showAll: (lines: number) => `Show All ${lines} Lines`,
};
