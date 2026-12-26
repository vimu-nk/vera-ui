export const timelineWords = {
  // Read out after a title.
  done: "Done",
  current: "Now",
  planned: "Planned",
  late: "Late",
  failed: "Failed",
  skipped: "Skipped",

  /** The mark between what has been and what is to come. */
  now: "Now",
  today: "Today",
  due: (date: string) => `Due ${date}`,
  // `time` is written out: "2 days".
  isLate: (time: string) => `${time} late`,
  isEarly: (time: string) => `${time} early`,
};
