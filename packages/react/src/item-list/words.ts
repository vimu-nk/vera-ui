export const reorderListWords = {
  /** Names a row whose title isn't plain text, when the app gives no `name`. */
  row: (place: number) => `Row ${place}`,
  /** Names a row on its grip, when the list counts its rows: "2. Income and Costs". */
  numbered: (place: number, name: string) => `${place}. ${name}`,
  /** Read out after a move. */
  wasMoved: (name: string, place: number, of: number) => `${name} is now ${place} of ${of}.`,
};
