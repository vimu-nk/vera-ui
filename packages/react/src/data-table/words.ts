import { titleCase, titleCaseSentence } from "../lib/title-case";

// The words of the Data Table and everything around it. Where a word is a function, its values
// arrive ready to show: "1,240 invoices", "$4,500". A count also comes as a plain number, for
// languages that need another word after 1, 2 or 5.

type Pair = readonly [string, string];

const things = (count: number, written: string, [one, many]: Pair) =>
  `${written} ${count === 1 ? one : many}`;

/**
 * Values in cells, and how they are put in order. Apart from the rest of the table, because small
 * parts such as a Comparison Table show the same values.
 */
export const cellWords = {
  yes: "Yes",
  no: "No",
  /** In place of a value that isn't there. */
  notSet: "Not Set",
  /** Names the button behind tags that don't fit. */
  moreIn: (count: number, column: string) => `+${count} more in ${column}`,
  /** Names the small line of earlier values beside a number. */
  recentValues: (column: string) => `${column}, Recent Values`,

  // Sorting: from first to last, and the other way.
  sortText: ["A to Z", "Z to A"] as Pair,
  sortDates: ["Oldest First", "Newest First"] as Pair,
  sortNumbers: ["Smallest First", "Largest First"] as Pair,
  sortYesNo: ["No First", "Yes First"] as Pair,
  sortSteps: ["First to Last", "Last to First"] as Pair,
};

/** Words that many parts of a table share. */
export const dataTableWords = {
  /** One row, and several, when the app doesn't say what they are. */
  noun: ["row", "rows"] as Pair,
  groupNoun: ["group", "groups"] as Pair,
  actionsFor: (name: string) => `Actions for ${name}`,
  tryAgain: "Try Again",
  cannotCopy: "Couldn't copy. Your browser blocked it.",

  // Sorting.
  sortBy: "Sort By",
  sortedBy: (column: string, way: string) => `Sorted by ${column}, ${way}.`,
  notSortedBy: (column: string) => `Not sorted by ${column}.`,
  /** Read out after a header, when the table is sorted by more than one column. */
  sortLevel: (level: number) => `, sort level ${level}`,
  aboutColumn: (column: string) => `About ${column}`,

  // Moving rows and columns.
  move: "Move",
  moveRow: (name: string) => `Move ${name}`,
  moveUp: "Move Up",
  moveDown: "Move Down",
  moveToTop: "Move to Top",
  moveToBottom: "Move to Bottom",
  showSavedOrder: "Show in Saved Order",
  columnMoved: (column: string, place: number) => `${column} is column ${place}.`,
  rowMoved: (name: string, place: number, of: number) => `${name} is number ${place} of ${of}.`,
  stuckGrouped: "Rows are grouped, so they can't be moved by hand.",
  stuckSorted: "Rows are sorted, so they can't be moved by hand.",
  stuckFiltered: "Some rows are hidden, so the rest can't be moved by hand.",

  // The rows.
  scrollable: (label: string) => `${label}, Scrollable`,
  order: "Order",
  choose: "Choose",
  details: "Details",
  actions: "Actions",
  selectPage: "Select All on This Page",
  selectList: "Select All on This List",
  selectAll: (rows: string) => `Select All ${titleCase(rows)}`,
  selectRow: (name: string) => `Select ${name}`,
  selectGroup: (group: string) => `Select All in ${group}`,
  detailsOf: (name: string) => `Details of ${name}`,
  rowsInside: (name: string) => `Rows inside ${name}`,
  loadingInside: "Loading the rows inside",
  level: (level: number) => `Level ${level}, `,
  /** After the name of a group that began on the page before. */
  continued: "Continued",
  showMore: "Show More",
  showLess: "Show Less",
  showMoreOf: (name: string) => `Show More of ${name}`,
  showLessOf: (name: string) => `Show Less of ${name}`,

  // Loading, empty and wrong.
  loading: (rows: string) => `Loading ${rows}`,
  updating: (rows: string) => `Updating ${titleCase(rows)}`,
  cannotLoad: (rows: string) => `Couldn't Load the ${titleCase(rows)}`,
  noneYet: (rows: string) => `No ${titleCase(rows)} Yet`,
  noneMatch: (rows: string) => `No ${titleCase(rows)} Match`,
  noneMatchSpoken: (rows: string) => `No ${rows} match.`,
  /** Read out after searching, with how many rows are left: "12 invoices". */
  found: (rows: string) => `${rows}.`,
  hiddenByFilter: (filter: string, rows: string) =>
    `Most are hidden by “${filter}”. Without it, ${rows} would show.`,
  hiddenBySearch: (search: string, rows: string) =>
    `Most are hidden by the search for “${search}”. Without it, ${rows} would show.`,
  tryOthers: "Try other words, or fewer filters.",
  removeFilterGroup: "Remove Filter Group",
  removeFilter: (column: string) => `Remove ${column} Filter`,
  clearSearch: "Clear Search",
  clearFilters: "Clear Filters",
  clearEverything: "Clear Everything",
  /** Live data that waits behind a button: "3 New Invoices". */
  newRows: (_count: number, written: string, rows: string) => `${written} New ${titleCase(rows)}`,
  rowsAdded: (rows: string) => `${rows} added.`,

  // Totals.
  total: "Total",
  average: "Average",
  lowest: "Lowest",
  highest: "Highest",
  count: "Count",
  mixedCurrencies: "Mixed Currencies",
  /** What the totals cover. */
  thisPage: "This Page",
  all: "All",

  // Copying, and the menu on a right-click.
  copyRow: "Copy Row",
  copyRowWithHeadings: "Copy Row With Headings",
  copyRows: (rows: string) => `Copy ${titleCase(rows)}`,
  copyRowsWithHeadings: (rows: string) => `Copy ${titleCase(rows)} With Headings`,
  copyColumn: (column: string) => `Copy ${column}`,
  /** Read out: "3 invoices copied." or "Amount copied." */
  copied: (what: string) => `${what} copied.`,
  /** Shown beside the button that copied: "3 Invoices Copied". */
  rowsCopied: (rows: string) => `${titleCase(rows)} Copied`,
  showOnly: (value: string) => `Show Only “${value}”`,
  filteredBy: (column: string) => `Filtered by ${column}.`,

  search: "Search",
};

/** The bar that appears while rows are chosen. */
export const bulkActionWords = {
  label: "Selected Rows",
  selected: "Selected",
  selectAll: (count: string) => `Select All ${count}`,
  copy: "Copy Rows",
  more: "More Actions",
  clear: "Clear Selection",
  nothing: "Nothing selected.",
  /** Read out. The first time, it also says where the actions are. */
  chosen: (rows: string, first: boolean, above: boolean) =>
    `${rows} selected.${first ? ` Actions are ${above ? "above" : "below"} the table.` : ""}`,
  totalOf: (column: string) => `Total ${column}`,
  averageOf: (column: string) => `Average ${column}`,
  /** Above the totals: "3 Invoices". */
  title: (rows: string) => rows.replace(/^\S+ \p{L}/u, (text) => text.toUpperCase()),
  cannotAdd: "These are in different currencies, so they can't be added up.",
};

/** Changing values in the table, and saving them. */
export const cellEditingWords = {
  edit: (column: string) => `Edit ${column}: `,
  choose: (column: string) => `Choose ${column}`,
  problem: "Problem",
  save: "Save",
  cancel: "Cancel",
  undo: "Undo",
  redo: "Redo",
  notSavedYet: "not saved yet",
  saving: "saving",
  unsaved: (count: number, written: string) =>
    `${written} unsaved ${count === 1 ? "change" : "changes"}.`,
  needFixing: (count: number, written: string) =>
    `${written} ${count === 1 ? "needs" : "need"} fixing first.`,
  // Read out.
  saved: (count: number) => (count === 1 ? "Saved." : `${count} changes saved.`),
  notSaved: (count: number, why: string) =>
    `${count} ${count === 1 ? "change was" : "changes were"} not saved. ${why}`,
  cannotSave: "Couldn't save. Try again.",
  undone: (count: number) => (count === 1 ? "Change undone." : `${count} changes undone.`),
  redone: (count: number) => (count === 1 ? "Change made again." : `${count} changes made again.`),
  fixFirst: (count: number) =>
    `${count} ${count === 1 ? "cell needs" : "cells need"} fixing before you can save.`,
  discarded: "Changes discarded.",
  // What is wrong with a value.
  enterNumber: "Enter a number, such as 1,250.",
  enterDate: "Enter a date, such as Dec 27, 2026.",
  enterYesOrNo: "Enter Yes or No.",
  notAChoice: (value: string, choices: string, more: boolean) =>
    `“${value}” is not one of the choices: ${choices}${more ? " and more" : ""}.`,
  empty: (column: string) => `${column} can't be empty.`,
  between: (column: string, low: string, high: string) =>
    `${column} must be between ${low} and ${high}.`,
  atLeast: (column: string, low: string) => `${column} must be at least ${low}.`,
  atMost: (column: string, high: string) => `${column} must be at most ${high}.`,
  onOrAfter: (column: string, day: string) => `${column} must be on or after ${day}.`,
  onOrBefore: (column: string, day: string) => `${column} must be on or before ${day}.`,
};

/** Rules that color the table, and the key that says what the colors mean. */
export const colorRuleWords = {
  label: "Color Rules",
  /** The button when it shows only an icon. */
  active: (label: string, rules: number) => `${label}, ${rules} On`,
  key: "What the Colors Mean",
  empty: "Color rows or cells when something is true, such as amounts over a limit.",
  yourRules: "Your Rules",
  allRules: "All Rules",
  rule: "Color Rule",
  newRule: "New Rule",
  add: "Add Rule",
  done: "Done",
  remove: "Remove",
  moveUp: "Move Up",
  moveDown: "Move Down",
  duplicate: "Duplicate",
  actionsFor: (rule: string) => `Actions for ${rule}`,
  use: (rule: string) => `Use ${rule}`,
  order: "When two rules fit the same place, the one higher up wins.",
  // Read out.
  removed: "Rule removed.",
  ruleRemoved: (rule: string) => `${rule} removed.`,
  moved: (rule: string, place: number, of: number) => `${rule} is rule ${place} of ${of}.`,
  // What a rule asks.
  column: "Column",
  kind: "Rule",
  match: "Matches a Condition",
  highest: "Is Among the Highest",
  lowest: "Is Among the Lowest",
  aboveAverage: "Is Above Average",
  belowAverage: "Is Below Average",
  repeated: "Appears More Than Once",
  once: "Appears Only Once",
  shade: "Shade From Low to High",
  bars: "Bars",
  arrows: "Arrows Up and Down",
  values: "A Color for Each Value",
  howMany: "How Many",
  countBy: "Count By",
  /** Counting in rows, in place of a name that is too long for its button. */
  countRows: (rows: string) => (rows.length > 9 ? "Rows" : titleCase(rows)),
  upFrom: "Up From",
  downTo: "Down To",
  lowerIsBetter: "Lower Is Better",
  color: "Color",
  highestColor: "Highest",
  lowestColor: "Lowest",
  noColor: "No Color",
  gray: "Gray",
  red: "Red",
  orange: "Orange",
  yellow: "Yellow",
  green: "Green",
  lime: "Lime",
  teal: "Teal",
  blue: "Blue",
  purple: "Purple",
  magenta: "Magenta",
  whatToColor: "What to Color",
  cell: "Cell",
  text: "Text",
  wholeRow: "Whole Row",
  name: "Name",
  // The name of a rule that nobody named.
  shadeOf: (column: string) => `${column}, Low to High`,
  barsOf: (column: string) => `${column} as Bars`,
  arrowsOf: (column: string) => `${column}, Up or Down`,
  valuesOf: (column: string) => `By ${column}`,
  highestOf: (count: string, column: string) => `Highest ${count} by ${column}`,
  lowestOf: (count: string, column: string) => `Lowest ${count} by ${column}`,
  aboveAverageOf: (column: string) => `${column} Above Average`,
  belowAverageOf: (column: string) => `${column} Below Average`,
  repeatedOf: (column: string) => `Repeated ${column}`,
  onceOf: (column: string) => `${column} Seen Once`,
  /** A condition, as the filters write it: "status is overdue". */
  matchOf: (condition: string) => titleCaseSentence(condition),
  /** Beside the arrows in the key: "from 10", "to 5". */
  from: (value: string) => `from ${value}`,
  to: (value: string) => `to ${value}`,
};

/** The menu behind the small arrow in a header. */
export const columnMenuWords = {
  label: (column: string) => `${column} Column Options`,
  thenBy: (column: string) => `Then by ${column}`,
  stopSorting: "Stop Sorting",
  filterBy: (column: string) => `Filter by ${column}`,
  groupBy: (column: string) => `Group by ${column}`,
  grouped: (column: string) => `Grouped by ${column}.`,
  pinToStart: "Pin to Start",
  pinToEnd: "Pin to End",
  unpin: "Unpin",
  moveLeft: "Move Left",
  moveRight: "Move Right",
  moved: (column: string, place: number, of: number) => `${column} is column ${place} of ${of}.`,
  width: "Width",
  wider: "Wider",
  narrower: "Narrower",
  fit: "Fit to Content",
  resetWidth: "Reset Width",
  hide: "Hide Column",
  hidden: (column: string) => `${column} is hidden. Show it again in Table Settings.`,
  showAll: "Show All Columns",
};

const cells = (count: number, written: string) => things(count, written, ["cell", "cells"]);

/** The keyboard, the clipboard and the menu of a Data Grid. */
export const dataGridWords = {
  copy: (count: number, written: string) => (count === 1 ? "Copy Cell" : `Copy ${written} Cells`),
  clear: (count: number, written: string) =>
    count === 1 ? "Clear Cell" : `Clear ${written} Cells`,
  fillFromAbove: "Fill From Above",
  fillDown: "Fill Down",
  // Read out.
  chosen: (rows: number, writtenRows: string, columns: number, writtenColumns: string) =>
    `${things(rows, writtenRows, ["row", "rows"])} by ${things(columns, writtenColumns, ["column", "columns"])} chosen.`,
  cleared: (count: number, written: string) => `${cells(count, written)} cleared.`,
  filled: (count: number, written: string) => `${cells(count, written)} filled.`,
  copied: (count: number, written: string) => `${cells(count, written)} copied.`,
  pasted: (count: number, written: string) => `${cells(count, written)} pasted.`,
  leftOut: (count: number, written: string) =>
    `${cells(count, written)} left out, because they are locked or past the end of the table.`,
  cellsCopied: "Cells copied.",
  cellLocked: "This cell can't be changed.",
  cellsLocked: "These cells can't be changed.",
};

/** Taking rows out as a file. */
export const exportWords = {
  label: "Export",
  file: "CSV File",
  selected: "Selected Rows",
  thisView: "This View",
  thisPage: "This Page",
  everything: "All Rows and Columns",
  copySelected: "Copy Selected Rows",
  copyView: "Copy This View",
  leftOut: (columns: number, names: string) =>
    columns === 1
      ? `${names} is left out, because it is sensitive.`
      : `${names} are left out, because they are sensitive.`,
  downloaded: (file: string) => `${file} downloaded.`,
  copied: (rows: string) => `${rows} rows copied.`,
  /** The heading of an extra column in the file, when amounts have their own currencies. */
  currencyOf: (column: string) => `${column} Currency`,
};

/** Filters, and the way they are written out: "Status", "is", "Overdue or Draft". */
export const filterWords = {
  label: "Filters",
  add: "Add Filter",
  filterBy: "Filter By",
  filterByColumn: (column: string) => `Filter by ${column}`,
  columns: "Columns",
  clear: "Clear",
  remove: (column: string) => `Remove ${column} Filter`,
  howTo: (column: string) => `How to Filter ${column}`,
  mustMatch: "Rows Must Match",
  matchAll: "Match All",
  matchAny: "Match Any",
  group: "Filter Group",
  groupOfFilters: "Group of Filters",
  groupHelp: "Rows that match one or another",
  newGroup: "New group",
  addToGroup: "Add to Group",
  removeGroup: "Remove Filter Group",
  from: "From",
  to: "To",
  period: "Period",
  days: "Days",
  // Read out.
  removed: (column: string) => `${column} filter removed.`,
  groupRemoved: "Filter group removed.",
  cleared: "Filters cleared.",
  nowAll: "Rows must match every filter in the group.",
  nowAny: "Rows can match any filter in the group.",

  /** Names the word between two filters, which changes to the other one: "or. Change to and". */
  changeJoin: (now: string, other: string) => `${now}. Change to ${other}`,

  // Between two filters or two values.
  or: "or",
  and: "and",
  // The question, after the name of the column.
  is: "is",
  isNot: "is not",
  hasAllOf: "has all of",
  contains: "contains",
  notContains: "does not contain",
  startsWith: "starts with",
  endsWith: "ends with",
  moreThan: "is more than",
  lessThan: "is less than",
  atLeast: "is at least",
  atMost: "is at most",
  between: "is between",
  on: "is on",
  before: "is before",
  after: "is after",
  upTo: "is up to",
  since: "is from",
  lastDays: "is in the last",
  nextDays: "is in the next",
  olderThan: "is older than",
  during: "is during",
  isEmpty: "is empty",
  isNotEmpty: "is not empty",
  isSet: "set",
  // The answer.
  range: (low: string, high: string) => `${low} and ${high}`,
  dayCount: (count: number) => `${count} ${count === 1 ? "day" : "days"}`,
  /** Beside the box where people type a number of days. */
  daysUnit: "days",
  // The same questions as buttons, when there is a list to choose from.
  choiceIs: "Is",
  choiceIsNot: "Is Not",
  choiceEmpty: "Empty",
  choiceFilled: "Filled In",
  tagsAny: "Any",
  tagsAll: "All",
  tagsNone: "None",
  tagsEmpty: "Empty",
  tagsFilled: "Filled",

  // Periods, in the middle of a sentence.
  today: "today",
  yesterday: "yesterday",
  tomorrow: "tomorrow",
  thisWeek: "this week",
  lastWeek: "last week",
  nextWeek: "next week",
  thisMonth: "this month",
  lastMonth: "last month",
  nextMonth: "next month",
  thisQuarter: "this quarter",
  lastQuarter: "last quarter",
  nextQuarter: "next quarter",
  thisYear: "this year",
  lastYear: "last year",
  /** Puts one of the words above on a button or in a list. */
  asTitle: (text: string) => titleCase(text),
  /** The same for a question, where only the first letter grows: "Is more than". */
  asQuestion: (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`,
  lastDaysTitle: (days: number) => `Last ${days} Days`,
  nextDaysTitle: (days: number) => `Next ${days} Days`,
};

/** Putting rows together. */
export const groupByWords = {
  label: "Group",
  /** On the button, once rows are grouped. */
  by: (columns: readonly string[]) => `By ${columns.join(", then ")}`,
  title: "Group By",
  second: "Then by",
  thenBy: (column: string) => `Then by ${column}`,
  nothingElse: "Nothing Else",
  openAll: "Open All Groups",
  closeAll: "Close All Groups",
  stop: "Stop Grouping",
  grouped: (columns: readonly string[]) => `Grouped by ${columns.join(", then ")}.`,
  notGrouped: "Not grouped.",
};

/** Filters, sorting and columns kept under a name. */
export const savedViewWords = {
  all: (rows: string) => `All ${titleCase(rows)}`,
  mine: "My Views",
  shared: "Shared Views",
  opensFirst: "Opens First",
  /** Read out after the name of the view. */
  changed: ", Changed",
  saveChanges: (view: string) => `Save Changes to ${view}`,
  undoChanges: "Undo Changes",
  saveAsMore: "Save as New View…",
  openFirst: "Open This View First",
  renameMore: "Rename…",
  deleteMore: "Delete View…",
  // Read out.
  showing: (view: string) => `Showing ${view}.`,
  saved: (view: string) => `${view} saved.`,
  nowFirst: (view: string) => `${view} now opens first.`,
  // Deleting one.
  deleteTitle: (view: string) => `Delete “${view}”?`,
  deleteShared: "Everyone who uses this view will lose it. The rows themselves are not touched.",
  deleteOwn: "Only the view goes. The rows themselves are not touched.",
  delete: "Delete View",
  // Naming one.
  saveAs: "Save as New View",
  saveAsHelp: "Keeps these filters, sorting and columns, so you can come back to them.",
  save: "Save View",
  renameTitle: "Rename View",
  rename: "Rename",
  cancel: "Cancel",
  name: "Name",
  needsName: "Give the view a name.",
  nameTaken: "You already have a view with this name.",
  share: "Share with Everyone",
  shareHelp: "People who can see this table can use the view.",
};

/** The strip under the rows. */
export const tableFooterWords = {
  /** Only some of them are on screen: "50 of 1,240 invoices". */
  some: (shown: string, rows: string) => `${shown} of ${rows}`,
  inGroups: (rows: string, groups: string) => `${rows} in ${groups}`,
  pagesOf: (rows: string) => `Pages of ${rows}`,
  more: "Load More",
};

/** Which columns show, in what order, and how tall the rows are. */
export const tableSettingsWords = {
  label: "Table Settings",
  reset: "Reset",
  wasReset: "Table settings are back to how they started.",
  rowHeight: "Row Height",
  compact: "Compact",
  standard: "Standard",
  roomy: "Roomy",
  wrap: "Wrap Long Text",
  columns: "Columns",
  pinnedToStart: "Pinned to Start",
  pinnedToEnd: "Pinned to End",
  move: (column: string) => `Move ${column}`,
  moveUp: "Move Up",
  moveDown: "Move Down",
  pinToStart: "Pin to Start",
  pinToEnd: "Pin to End",
  unpin: "Unpin",
  moved: (column: string, place: number, of: number) => `${column} is column ${place} of ${of}.`,
  shown: (count: number, of: number) => `${count} of ${of} columns are shown.`,
};
