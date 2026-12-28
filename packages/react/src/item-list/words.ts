export const reorderListWords = {
  /** Names a row whose title isn't plain text, when the app gives no `name`. */
  row: (place: number) => `Row ${place}`,
  /** Read out after a move. */
  wasMoved: (name: string, place: number, of: number) => `${name} is now ${place} of ${of}.`,
};
