export const dashboardBoardWords = {
  // The sizes of a card.
  size: "Size",
  small: "Small",
  medium: "Medium",
  tall: "Tall",
  large: "Large",
  wide: "Full Width",

  // The buttons above the board.
  arrange: "Arrange",
  done: "Done",
  undo: "Undo",
  reset: "Reset",
  addCard: "Add Card",
  addTitle: "Add a Card",
  add: "Add",
  addNamed: (card: string) => `Add ${card}`,
  help: "Drag cards to move them, and pull a corner to resize.",

  empty: "No Cards Yet",
  emptyText: "Add the cards you want to see here every day.",

  // The menu of a card.
  arrangeNamed: (card: string) => `Arrange ${card}`,
  handle: "Drag, or Press for More",
  moveBack: "Move Back",
  moveForward: "Move Forward",
  moveToStart: "Move to Start",
  moveToEnd: "Move to End",
  remove: "Remove",

  // Read out after a change.
  moved: (card: string, place: number, of: number) => `${card} is now ${place} of ${of}.`,
  resized: (card: string, size: string) => `${card} is now ${size}.`,
  removed: (card: string) => `${card} is off the board. You can add it again.`,
  added: (card: string) => `${card} is on the board.`,
  undone: "Undone.",
  wasReset: "The board is back to how it started.",
};
