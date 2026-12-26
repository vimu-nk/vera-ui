export const dateTimePickerWords = {
  /** Names the pair, when the app doesn't. */
  label: "Date and Time",
  day: (label: string) => `${label}, Day`,
  time: (label: string) => `${label}, Time`,

  // When the clocks go back, an hour comes twice.
  twice: (time: string) => `The clocks go back, so ${time} comes twice.`,
  which: (time: string) => `Which ${time}`,
  /** `offset` is the difference to UTC: "UTC-4". */
  first: (offset: string) => `First (${offset})`,
  second: (offset: string) => `Second (${offset})`,

  // When the clocks go forward, an hour is skipped.
  skipped: (typed: string, now: string) =>
    `The clocks go forward that night and skip ${typed}, so this is now ${now}.`,
};
