/** The count under a Text Area with `maxCount`. `written` is the number the way the app writes it. */
export const textAreaWords = {
  left: (characters: number, written: string) =>
    `${written} ${characters === 1 ? "character" : "characters"} left`,
  tooMany: (characters: number, written: string) =>
    `${written} ${characters === 1 ? "character" : "characters"} too many`,
};
