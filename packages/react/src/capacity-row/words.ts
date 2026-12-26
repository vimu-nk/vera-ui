export const capacityRowWords = {
  closed: "Closed",
  full: "Full",
  over: (amount: string) => `Over by ${amount}`,
  free: (amount: string) => `${amount} free`,
  /** How much is used. */
  used: (used: string, capacity: string) => `${used} of ${capacity}`,
};
