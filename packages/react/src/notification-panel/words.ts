export const notificationWords = {
  title: "Notifications",
  /** What the number on the bell counts: "3 unread". */
  unreadCount: "unread",
  /** Names the choice between all and unread. */
  show: "Show",
  all: "All",
  unread: "Unread",
  markAllAsRead: "Mark All as Read",
  allMarkedAsRead: "All notifications marked as read.",
  options: "Notification Options",
  groupBy: "Group By",
  day: "Day",
  record: "Record",
  settings: "Notification Settings",
  today: "Today",
  yesterday: "Yesterday",
  noneYet: "No Notifications Yet",
  noneYetText: "Requests, changes and reminders will show up here.",
  caughtUp: "All Caught Up",
  caughtUpText: "You have read everything.",
  loadOlder: "Load Older",

  // One notification.
  /** Read out after its title. */
  isUnread: ", unread",
  earlier: (count: number) => `${count} Earlier ${count === 1 ? "Update" : "Updates"}`,
  optionsFor: (title: string) => `Options for ${title}`,
  optionsHint: "Options",
  markAsRead: "Mark as Read",
  markAsUnread: "Mark as Unread",
  mute: (kind: string) => `Mute ${kind}`,
};
