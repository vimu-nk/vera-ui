/** The words of a Pagination. Numbers arrive written the way the app writes them. */
export const paginationWords = {
  /** Names it for screen readers. */
  label: "Pages",
  /** What is listed, when the app doesn't say. */
  noun: "rows",
  /** Which rows are on screen: "1–25 of 340 invoices". There is no total when nobody counted. */
  range: (rows: string, noun: string, total?: string) =>
    total === undefined ? `${rows} ${noun}` : `${rows} of ${total} ${noun}`,
  none: (noun: string) => `No ${noun}`,
  perPage: "Per Page",
  /** Names the choice of how many: "Invoices Per Page". */
  nounPerPage: (noun: string) => `${noun.charAt(0).toUpperCase()}${noun.slice(1)} Per Page`,
  /** On a phone, and read out after moving: "Page 2 of 14". */
  page: (page: string, pages?: string) =>
    pages === undefined ? `Page ${page}` : `Page ${page} of ${pages}`,
  firstPage: "First Page",
  lastPage: "Last Page",
  /** Names the box where people type a page. */
  goToPage: "Go to Page",
  previous: "Previous",
  previousPage: "Previous Page",
  next: "Next",
  nextPage: "Next Page",
  backFive: "Back Five Pages",
  forwardFive: "Forward Five Pages",
};
