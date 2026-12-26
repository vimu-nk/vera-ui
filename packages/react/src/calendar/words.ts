export const calendarWords = {
  previousMonth: "Go to the Previous Month",
  nextMonth: "Go to the Next Month",
  /** What screen readers hear for a day. `date` is written out: "Monday, December 21, 2026". */
  day: (date: string, today: boolean, selected: boolean) =>
    `${today ? "Today, " : ""}${date}${selected ? ", selected" : ""}`,

  // The month and the year above the days, which open lists of their own.
  chooseMonth: (month: string) => `Choose Month: ${month}`,
  chooseYear: (year: string) => `Choose Year: ${year}`,
  previousYear: "Previous Year",
  nextYear: "Next Year",
  monthsIn: (year: string) => `Months in ${year}`,
  previousYears: (years: number) => `Previous ${years} Years`,
  nextYears: (years: number) => `Next ${years} Years`,
  yearsFromTo: (first: string, last: string) => `Years ${first} to ${last}`,
};
