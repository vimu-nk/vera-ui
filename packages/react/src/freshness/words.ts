const changes = (count: number) => `${count} ${count === 1 ? "Change" : "Changes"} Waiting`;

export const freshnessWords = {
  live: "Live",
  /** Read out after "Live". */
  liveUpdated: (ago: string) => `, updated ${ago}`,
  outOfDate: "Out of Date",
  /** How old the data is: "Updated 2 min ago". */
  updated: (ago: string) => `Updated ${ago}`,
  neverUpdated: "Never updated",
  refresh: "Refresh",
  refreshing: "Refreshing",
};

/** The words of a Sync Status. */
export const syncStatusWords = {
  saving: "Saving…",
  synced: "All Changes Saved",
  waiting: (count: number) => (count > 0 ? changes(count) : "Waiting to Send"),
  offline: (count: number) => (count > 0 ? `Offline · ${changes(count)}` : "Offline"),
  error: "Couldn't Sync",
  retry: "Retry",
};
