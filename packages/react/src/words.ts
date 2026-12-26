// Every word inside Vera's parts, in English: the file to start a translation from. The parts
// themselves never read this one, so an app only carries the words of the parts it uses.
import {
  bulkActionWords,
  cellEditingWords,
  cellWords,
  colorRuleWords,
  columnMenuWords,
  dataGridWords,
  dataTableWords,
  exportWords,
  filterWords,
  groupByWords,
  savedViewWords,
  tableFooterWords,
  tableSettingsWords,
} from "./data-table/words";
import { paginationWords } from "./pagination/words";

/** All of them, by part. Give your own to a FormatProvider as `words`. */
export const englishWords = {
  bulkActions: bulkActionWords,
  cellEditing: cellEditingWords,
  cells: cellWords,
  colorRules: colorRuleWords,
  columnMenu: columnMenuWords,
  dataGrid: dataGridWords,
  dataTable: dataTableWords,
  export: exportWords,
  filters: filterWords,
  groupBy: groupByWords,
  pagination: paginationWords,
  savedViews: savedViewWords,
  tableFooter: tableFooterWords,
  tableSettings: tableSettingsWords,
};

export type EnglishWords = typeof englishWords;
export type { VeraWords, WordSettings } from "./lib/words";
