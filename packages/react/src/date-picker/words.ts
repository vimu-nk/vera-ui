export const datePickerWords = {
  choose: "Choose Date",
  today: "Today",
  /** Shown while the field is empty. Gets the format, "MM/dd/yyyy". */
  placeholder: (format: string) => format.toUpperCase(),

  // Under the field when something is wrong.
  invalid: (example: string) => `Enter a date like ${example}.`,
  outside: (first: string, last: string) => `Choose a date from ${first} to ${last}.`,
  tooEarly: (first: string) => `Choose a date on or after ${first}.`,
  tooLate: (last: string) => `Choose a date on or before ${last}.`,
};
