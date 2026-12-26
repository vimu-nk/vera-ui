export const pinnedAndRecentWords = {
  pinned: "Pinned",
  recent: "Recent",
  /** Names the one button for both lists, when the navigation is folded. */
  both: (pinned: string, recent: string) => `${pinned} and ${recent}`,
  clear: "Clear",
  pin: "Pin",
  unpin: "Unpin",
  pinRecord: (record: string) => `Pin ${record}`,
  pinToNavigation: "Pin to Navigation",
  unpinFromNavigation: "Unpin From Navigation",
  optionsFor: (record: string) => `Options for ${record}`,
  moveUp: "Move Up",
  moveDown: "Move Down",

  // Read out after a change.
  wasPinned: (record: string) => `${record} pinned.`,
  wasUnpinned: (record: string) => `${record} unpinned.`,
  wasMoved: (record: string, place: number, of: number) => `${record} moved to ${place} of ${of}.`,
  wasCleared: "Recent list cleared.",
};
