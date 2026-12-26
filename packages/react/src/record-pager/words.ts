export const recordPagerWords = {
  /** What people step through, when the app doesn't say. */
  noun: "Record",
  previous: (noun: string) => `Previous ${noun}`,
  next: (noun: string) => `Next ${noun}`,
  /** Where this one is: "3 of 28". There is no total when nobody counted. */
  place: (place: string, total?: string) => (total === undefined ? place : `${place} of ${total}`),
};
