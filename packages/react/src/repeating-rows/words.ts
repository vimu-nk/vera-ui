export const repeatingRowsWords = {
  /** What one line is, when the app doesn't say. */
  item: "Line",
  /** Names one line: "Line 2". */
  name: (item: string, place: number) => `${item} ${place}`,
  add: (item: string) => `Add ${item}`,
  full: (max: number) => `That's all ${max}. Remove one to add another.`,
  copy: "Copy",
  copyLine: (name: string) => `Copy ${name}`,
  remove: "Remove",
  removeLine: (name: string) => `Remove ${name}`,
  /** Under the lines, beside Undo. */
  removed: (name: string) => `${name} removed.`,
  undo: "Undo",
  /** Names the totals for screen readers. */
  totals: "Totals",

  // Read out after a change.
  wasAdded: (name: string) => `${name} added.`,
  wasCopied: (name: string) => `${name} copied.`,
  wasRemoved: (name: string) => `${name} removed. You can undo this below the list.`,
  isBack: (name: string) => `${name} is back.`,
  wasMoved: (name: string, place: number, of: number) => `${name} is now ${place} of ${of}.`,
};
