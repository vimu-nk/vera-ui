/** English titles: "unpaid invoices" becomes "Unpaid Invoices". */
export const titleCase = (text: string): string =>
  text.replace(/(^|\s)\p{L}/gu, (letter) => letter.toUpperCase());

const SMALL_WORDS = /(^|\s)(?!(?:and|or|by|the|of|in|to|than)\s)\p{L}/gu;
/** The same for a whole sentence, where small words stay small: "Status Is Overdue or Draft". */
export const titleCaseSentence = (text: string): string =>
  text.replace(SMALL_WORDS, (letter) => letter.toUpperCase());
