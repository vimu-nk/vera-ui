export const priorityWords = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
  /** Read out when only the bars show. */
  spoken: (level: string) => `Priority: ${level}`,
};
