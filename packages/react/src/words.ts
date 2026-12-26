// Every word inside Vera's parts, in English: the file to start a translation from. The parts
// themselves never read this one, so an app only carries the words of the parts it uses.
import { accountMenuWords } from "./account-menu/words";
import { aiLabelWords } from "./ai-label/words";
import { alertDialogWords } from "./alert-dialog/words";
import { appHeaderWords } from "./app-header/words";
import { backToTopWords } from "./back-to-top/words";
import { badgeWords } from "./badge/words";
import { bannerWords } from "./banner/words";
import { bottomNavigationWords } from "./bottom-navigation/words";
import { breadcrumbsWords } from "./breadcrumbs/words";
import { calendarWords } from "./calendar/words";
import { checkboxGroupWords } from "./checkbox/words";
import { comboboxWords } from "./combobox/words";
import { commandPaletteWords } from "./command-palette/words";
import { confirmPopoverWords } from "./confirm-popover/words";
import { copyButtonWords } from "./copy-button/words";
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
import { datePickerWords } from "./date-picker/words";
import { dateRangePickerWords } from "./date-range-picker/words";
import { dateTimePickerWords } from "./date-time-picker/words";
import { dialogWords } from "./dialog/words";
import { drawerWords } from "./drawer/words";
import { emptyStateWords } from "./empty-state/words";
import { errorBoundaryWords } from "./error-boundary/words";
import { featureTourWords } from "./feature-tour/words";
import { fieldWords } from "./field/words";
import { fileUploadWords } from "./file-upload/words";
import { errorSummaryWords } from "./form/words";
import { formattedValueWords } from "./formatted-value/words";
import { freshnessWords, syncStatusWords } from "./freshness/words";
import { closeButtonWords } from "./icon-button/words";
import { infoTipWords } from "./info-tip/words";
import { inlineMessageWords } from "./inline-message/words";
import { kbdWords } from "./kbd/words";
import { keyboardShortcutsWords } from "./keyboard-shortcuts/words";
import { moveHandleWords } from "./lib/move-handle.words";
import { toneWords } from "./lib/tones.words";
import { loadingBarWords } from "./loading-bar/words";
import { menuButtonWords } from "./menu-button/words";
import { navigationMenuWords } from "./navigation-menu/words";
import { notificationWords } from "./notification-panel/words";
import { numberInputWords } from "./number-input/words";
import { onThisPageWords } from "./on-this-page/words";
import { oneTimeCodeWords } from "./one-time-code/words";
import { paginationWords } from "./pagination/words";
import { passwordInputWords } from "./password-input/words";
import { pinnedAndRecentWords } from "./pinned-and-recent/words";
import { priorityWords } from "./priority-indicator/words";
import { progressBarWords } from "./progress-bar/words";
import { recordPagerWords } from "./record-pager/words";
import { editConflictWords, recordPresenceWords } from "./record-presence/words";
import { repeatPickerWords, repeatScopeWords, repeatWords } from "./repeat-picker/words";
import { repeatingRowsWords } from "./repeating-rows/words";
import { searchInputWords } from "./search-input/words";
import { sectionMessageWords } from "./section-message/words";
import { selectWords } from "./select/words";
import { selectPanelWords } from "./select-panel/words";
import { sessionTimeoutWords } from "./session-timeout/words";
import { sideNavigationWords } from "./side-navigation/words";
import { skipLinkWords } from "./skip-link/words";
import { sliderWords } from "./slider/words";
import { stepsWords } from "./steps/words";
import { tabsWords } from "./tabs/words";
import { tagWords } from "./tag/words";
import { tagInputWords } from "./tag-input/words";
import { taskTrayWords } from "./task-tray/words";
import { textInputWords } from "./text-input/words";
import { timeInputWords } from "./time-input/words";
import { toastWords } from "./toast/words";
import { toolbarWords } from "./toolbar/words";
import { unsavedChangesWords } from "./unsaved-changes/words";
import { workspaceSwitcherWords } from "./workspace-switcher/words";
import { workspaceTabsWords } from "./workspace-tabs/words";

/** All of them, by part. Give your own to a FormatProvider as `words`. */
export const englishWords = {
  accountMenu: accountMenuWords,
  aiLabel: aiLabelWords,
  alertDialog: alertDialogWords,
  appHeader: appHeaderWords,
  backToTop: backToTopWords,
  badge: badgeWords,
  banner: bannerWords,
  bottomNavigation: bottomNavigationWords,
  breadcrumbs: breadcrumbsWords,
  bulkActions: bulkActionWords,
  calendar: calendarWords,
  cellEditing: cellEditingWords,
  cells: cellWords,
  checkboxGroup: checkboxGroupWords,
  closeButton: closeButtonWords,
  colorRules: colorRuleWords,
  columnMenu: columnMenuWords,
  combobox: comboboxWords,
  commandPalette: commandPaletteWords,
  confirmPopover: confirmPopoverWords,
  copyButton: copyButtonWords,
  dataGrid: dataGridWords,
  dataTable: dataTableWords,
  datePicker: datePickerWords,
  dateRangePicker: dateRangePickerWords,
  dateTimePicker: dateTimePickerWords,
  dialog: dialogWords,
  drawer: drawerWords,
  editConflict: editConflictWords,
  emptyState: emptyStateWords,
  errorBoundary: errorBoundaryWords,
  errorSummary: errorSummaryWords,
  export: exportWords,
  featureTour: featureTourWords,
  field: fieldWords,
  fileUpload: fileUploadWords,
  filters: filterWords,
  formattedValue: formattedValueWords,
  freshness: freshnessWords,
  groupBy: groupByWords,
  infoTip: infoTipWords,
  inlineMessage: inlineMessageWords,
  kbd: kbdWords,
  keyboardShortcuts: keyboardShortcutsWords,
  loadingBar: loadingBarWords,
  menuButton: menuButtonWords,
  moveHandle: moveHandleWords,
  navigationMenu: navigationMenuWords,
  notifications: notificationWords,
  numberInput: numberInputWords,
  onThisPage: onThisPageWords,
  oneTimeCode: oneTimeCodeWords,
  pagination: paginationWords,
  passwordInput: passwordInputWords,
  pinnedAndRecent: pinnedAndRecentWords,
  priority: priorityWords,
  progressBar: progressBarWords,
  recordPager: recordPagerWords,
  recordPresence: recordPresenceWords,
  repeat: repeatWords,
  repeatPicker: repeatPickerWords,
  repeatScope: repeatScopeWords,
  repeatingRows: repeatingRowsWords,
  savedViews: savedViewWords,
  searchInput: searchInputWords,
  sectionMessage: sectionMessageWords,
  select: selectWords,
  selectPanel: selectPanelWords,
  sessionTimeout: sessionTimeoutWords,
  sideNavigation: sideNavigationWords,
  skipLink: skipLinkWords,
  slider: sliderWords,
  steps: stepsWords,
  syncStatus: syncStatusWords,
  tableFooter: tableFooterWords,
  tableSettings: tableSettingsWords,
  tabs: tabsWords,
  tag: tagWords,
  tagInput: tagInputWords,
  taskTray: taskTrayWords,
  textInput: textInputWords,
  timeInput: timeInputWords,
  toast: toastWords,
  tones: toneWords,
  toolbar: toolbarWords,
  unsavedChanges: unsavedChangesWords,
  workspaceSwitcher: workspaceSwitcherWords,
  workspaceTabs: workspaceTabsWords,
};

export type EnglishWords = typeof englishWords;
export type { VeraWords, WordSettings } from "./lib/words";
