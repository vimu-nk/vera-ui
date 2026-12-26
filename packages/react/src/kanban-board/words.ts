export const kanbanBoardWords = {
  addCard: "Add Card",
  /** In the small form for a new card. */
  title: "Title",
  titleFor: (column: string) => `Title, ${column}`,
  add: "Add",
  done: "Done",

  // On top of a column.
  ofLimit: (cards: string, limit: number) => `${cards} of ${limit}`,
  overLimit: "over the limit",
  fold: "Fold",
  foldNamed: (column: string) => `Fold ${column}`,
  unfold: (column: string, cards: number) =>
    `Unfold ${column}, ${cards} ${cards === 1 ? "card" : "cards"}`,

  // What a full column says about one more card.
  isFull: (column: string) => `${column} is full`,
  tooMany: (cards: number, limit: number) => `${cards} cards, the limit is ${limit}`,

  // The menu of a card.
  actionsFor: (card: string) => `Actions for ${card}`,
  moveTo: "Move To",
  /** After a column in that menu. */
  full: "full",
  top: "Top of the Column",
  bottom: "Bottom of the Column",

  // On a card.
  blocked: "Blocked:",
  notMoved: (days: number) => `Not moved for ${days} days`,
  peopleOn: (card: string) => `People on ${card}`,

  // What screen readers hear.
  help: "Press Space to pick it up and move it with the arrow keys, or use its menu.",
  position: (place: number, of: number) => `${place} of ${of}`,
  /** `column` is left out when it stays in the same one. */
  moved: (card: string, place: number, of: number, column?: string) =>
    `${card} moved${column ? ` to ${column}` : ""}, ${place} of ${of}.`,
  added: (card: string, column: string) => `${card} added to ${column}.`,
};
