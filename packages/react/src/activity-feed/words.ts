export const activityFeedWords = {
  today: "Today",
  yesterday: "Yesterday",
  empty: "No Activity Yet",
  emptyText: "Changes and comments will show up here.",
  /** The switch that hides what the system did by itself. */
  automatic: "Automatic Events",
  newSince: (count: string) => `${count} New Since Your Last Visit`,
  loadOlder: "Load Older",
  /** After the newest of several alike. `more` is the button with the word below. */
  andMore: (more: string) => `and ${more}`,
  more: (count: number) => `${count} more`,
};
