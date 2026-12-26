export const workspaceTabsWords = {
  /** Names the row for screen readers. */
  label: "Open Records",
  new: "New Tab",
  close: "Close",
  closeOthers: "Close Others",
  closeAll: "Close All",
  closeTab: (tab: string) => `Close ${tab}`,
  /** Read out after a tab with changes. */
  notSaved: ", not saved",
  allOpen: "All Open Tabs",
  allOpenCount: (count: number) => `All Open Tabs, ${count}`,

  // Read out after a change.
  closed: (tab: string) => `${tab} closed.`,
  closedMany: (closed: number, open: number) => `${closed} tabs closed, ${open} open.`,
};
