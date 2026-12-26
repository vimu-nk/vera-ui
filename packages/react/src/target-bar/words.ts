export const targetBarWords = {
  target: "Target",
  /** In place of "Target", when it is a limit to stay under. */
  limit: "Limit",
  expected: "Expected by Today",
  of: (value: string, target: string) => `${value} of ${target}`,

  // How far there is to go.
  reached: "Target reached",
  past: (amount: string) => `${amount} past target`,
  toGo: (amount: string) => `${amount} to go`,
  over: (amount: string) => `${amount} over`,
  left: (amount: string) => `${amount} left`,
  behind: "Behind Pace",
  /** For a limit: it is being used up too fast. */
  ahead: "Ahead of Pace",
};
