export const printSheetWords = {
  print: "Print",
  /** At the foot of every page. */
  pageNumber: (page: number, pages: number) => `Page ${page} of ${pages}`,
  /** Above the preview. `paper` is "A4" or the word below. */
  pages: (pages: number, paper: string) => `${pages} ${pages === 1 ? "Page" : "Pages"}, ${paper}`,
  letter: "Letter",
  /** Names the rest of a table on the next page, for screen readers. */
  continued: (table: string) => `${table}, Continued`,
  zoomIn: "Zoom In",
  zoomOut: "Zoom Out",
  /** Names the button with the zoom, which fits the page again. */
  fitToWidth: (zoom: string) => `${zoom}, Fit to Width`,
  previewOf: (title: string) => `Preview of ${title}`,
};
