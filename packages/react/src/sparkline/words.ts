/** What screen readers hear in place of the line. */
export const sparklineWords = {
  summary: (label: string, latest: string, lowest: string, highest: string) =>
    `${label}: latest ${latest}, lowest ${lowest}, highest ${highest}`,
  none: (label: string) => `${label}, no values yet`,
};
