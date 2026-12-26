const rowsOf = (rows: number, written: string) => `${written} ${rows === 1 ? "row" : "rows"}`;

// `written` is the number of rows in the app's own way: "1,240".
export const importStepsWords = {
  /** Names the steps, and the bar with the buttons. */
  importNamed: (label: string) => `Import ${label}`,
  buttons: "Import",
  back: "Back",
  continue: "Continue",

  // The four steps.
  upload: "Upload",
  match: "Match Columns",
  fix: "Fix Problems",
  import: "Import",

  // Step 1.
  uploadTitle: (label: string) => `Upload Your ${label}`,
  uploadText:
    "Choose a CSV file, or copy cells in Excel and paste them here. You see everything before it comes in.",
  file: (label: string) => `File with ${label}`,
  fileHint: (most: string) =>
    `One row for each, with the names of the columns on top. Up to ${most} rows. In Excel, use Save As and choose CSV UTF-8.`,
  template: "Download a Template",
  /** The name of the file, without ".csv". */
  templateFile: (label: string) => `${label} Template`,
  /** In place of the name of the file, after pasting. */
  pasted: "Pasted Cells",
  /** A column without a name. */
  column: (place: number) => `Column ${place}`,
  nothingInFile:
    "There is nothing in this file yet. It needs a row of names and at least one row under it.",
  tooManyRows: (rows: number, written: string, most: string) =>
    `This file has ${rowsOf(rows, written)}. Split it into files of ${most} or fewer.`,
  notReadable: "This file couldn't be read. Save it again as CSV and retry.",

  // Step 2.
  matchTitle: "Match the Columns",
  matchText: (matched: number, columns: number) =>
    `Say what each column of the file is. We matched ${matched} of ${columns} for you.`,
  // `fields` is a list of names: "Employee ID, Email".
  noColumn: (fields: string, count: number) =>
    `No column has ${fields} yet. Every row needs ${count === 1 ? "it" : "them"}.`,
  chooseColumn: (fields: string, count: number) =>
    `Choose the column for ${fields}. Every row needs ${count === 1 ? "it" : "them"}.`,
  emptyColumn: "Nothing in this column",
  fieldFor: (column: string) => `Field for ${column}`,
  leaveOut: "Leave Out",
  /** Under a field that another column has already. */
  taken: (column: string) => `Now ${column}`,
  whichFirst: (date: string) => `Which comes first in ${date}?`,
  dateOrder: (column: string) => `Date Order of ${column}`,
  day: "Day",
  month: "Month",
  firstRowNames: "The First Row Has the Names of the Columns",
  checkFailed: (label: string) =>
    `We couldn't check which ${label} you have already. Try again in a moment.`,

  // Step 3.
  fixTitle: "Fix What Is Wrong",
  rightTitle: "Everything Looks Right",
  canComeIn: (rows: number, written: string) => `${rowsOf(rows, written)} can come in.`,
  /** Before the two numbers below. */
  fixText: (fine: string, wrong: string) => `${fine}, and ${wrong}.`,
  rowsFine: (rows: number, written: string) => `${rowsOf(rows, written)} can come in`,
  rowsWrong: (rows: number, written: string) =>
    `${written} ${rows === 1 ? "row needs" : "rows need"} a look`,
  known: (rows: number, written: string, label: string) =>
    `${written} ${rows === 1 ? "row is" : "rows are"} in ${label} already.`,
  knownLabel: (label: string) => `${label} You Have Already`,
  updateThem: "Update Them",
  leaveThemOut: "Leave Them Out",
  unknownWords: "Words We Don't Know",
  quoted: (text: string) => `“${text}”`,
  inRows: (field: string, rows: number, written: string) => `${field} in ${rowsOf(rows, written)}`,
  use: (choice: string) => `Use ${choice}`,
  choiceFor: (field: string, text: string) => `${field} for ${text}`,
  chooseField: (field: string) => `Choose ${field}`,
  choose: "Choose",
  /** Read out after a word is fixed. */
  isNow: (text: string, choice: string, rows: number, written: string) =>
    `${text} is now ${choice} in ${rowsOf(rows, written)}.`,
  rows: "Rows",
  rowsToShow: "Rows to Show",
  needsFixing: (rows: number) => `Needs Fixing (${rows})`,
  allRows: (rows: number) => `All Rows (${rows})`,
  noneNeedsFixing: "No single row needs fixing.",
  tableLabel: (label: string) => `Rows of ${label}`,
  row: "Row",
  actions: "Actions",
  cell: (field: string, row: number) => `${field}, Row ${row}`,
  leaveOutRow: (row: number) => `Leave Out Row ${row}`,
  bringBack: "Bring Back",
  bringBackRow: (row: number) => `Bring Back Row ${row}`,
  showMore: (more: number, all: string) => `Show ${more} More of ${all}`,
  willBeLeftOut: (rows: number, written: string) => `${rowsOf(rows, written)} will be left out.`,
  leaveOutRows: (rows: number, written: string) =>
    `Leave Out ${written} ${rows === 1 ? "Row" : "Rows"}`,
  stillWrong: (rows: number, written: string) =>
    rows === 1
      ? `${written} row still needs fixing. Fix it, or leave it out.`
      : `${written} rows still need fixing. Fix them, or leave them out.`,
  importRows: (rows: number, written: string) => `Import ${written} ${rows === 1 ? "Row" : "Rows"}`,

  // What can be wrong with a cell.
  missing: (field: string) => `${field} is missing.`,
  notNumber: (text: string) => `"${text}" is not a number.`,
  notDate: (text: string) => `"${text}" is not a date.`,
  notEmail: (text: string) => `"${text}" is not an email address.`,
  notChoice: (text: string) => `"${text}" is not one of the choices.`,
  sameAsRow: (row: number, field: string) => `Row ${row} has the same ${field}.`,

  // Step 4.
  importing: (label: string) => `Importing ${label}`,
  progress: (done: string, rows: number, written: string) => `${done} of ${rowsOf(rows, written)}`,
  stopped: "The import stopped, and nothing was added. Try again in a moment.",
  imported: (label: string) => `${label} Imported`,
  // Joined with commas: "120 rows added, 4 rows left out."
  added: (rows: number, written: string) => `${rowsOf(rows, written)} added`,
  updated: (rows: number, written: string) => `${rowsOf(rows, written)} updated`,
  leftOut: (rows: number, written: string) => `${rowsOf(rows, written)} left out`,
  importAnother: "Import Another File",

  // The file with the rows that did not come in.
  downloadLeftOut: (rows: number, written: string) =>
    `Download ${written} ${rows === 1 ? "Row" : "Rows"} Left Out`,
  leftOutFile: (label: string) => `${label} Left Out`,
  reason: "Reason",
};
