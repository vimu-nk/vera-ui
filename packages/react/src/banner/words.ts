export const bannerWords = {
  dismiss: "Dismiss",
  offline: "You're Offline",
  tryAgain: "Try Again",
  /** While offline. `count` changes wait to be sent. */
  offlineText: (count: number) =>
    count > 0
      ? `${count} ${count === 1 ? "change" : "changes"} will be sent when you reconnect.`
      : "You can keep working; we'll reconnect when we can.",
  backOnline: (count: number) =>
    count > 0 ? "You're back online. Sending your changes now." : "You're back online.",
};
