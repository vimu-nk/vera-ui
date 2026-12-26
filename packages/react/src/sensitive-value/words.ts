export const sensitiveValueWords = {
  show: "Show",
  showNamed: (label: string) => `Show ${label}`,
  hide: "Hide",
  hideNamed: (label: string) => `Hide ${label}`,
  tryAgain: "Couldn't Show It. Try Again",
  tryAgainNamed: (label: string) => `Try Again to Show ${label}`,
  copy: (label: string) => `Copy ${label}`,
  failed: "Couldn't show it",

  // What screen readers hear.
  hidden: (label: string, ending?: string) =>
    `${label} hidden${ending ? `, ends in ${ending}` : ""}`,
  /** `seconds` is left out when it stays. */
  shown: (label: string, seconds?: number) =>
    `${label} shown.${seconds === undefined ? "" : ` It hides again in ${seconds} seconds.`}`,
  notShown: (label: string) => `${label} couldn't be shown.`,
};
