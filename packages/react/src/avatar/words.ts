export const avatarWords = {
  // Read out after the name.
  online: "Online",
  away: "Away",
  busy: "Busy",
  offline: "Offline",

  // A group of people.
  people: (count: number) => `${count} ${count === 1 ? "person" : "people"}`,
  /** Under the names, when the app gave only the first few. */
  more: (count: string) => `and ${count} more`,
};
