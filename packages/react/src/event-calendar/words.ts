export const eventCalendarWords = {
  addEvent: "Add Event",
  allDay: "All day",
  /** In the corner of a day, when not everything fits. */
  more: (events: number) => `${events} more`,
  moreOn: (events: number, day: string) => `${events} more on ${day}`,

  // The line at the foot.
  count: (events: number) => `${events} ${events === 1 ? "event" : "events"}`,
  /** `zone` is "New York, UTC-5". */
  timesIn: (zone: string) => `Times in ${zone}`,

  // The agenda.
  today: (day: string) => `Today, ${day}`,
  tomorrow: (day: string) => `Tomorrow, ${day}`,
  nothingToday: "Nothing planned.",
  empty: "Nothing Planned",
  emptyText: "There is nothing in these days.",

  // What screen readers hear.
  openDay: (day: string) => `Open ${day}`,
  events: (month: string, events: number) => `${month}, ${events} events`,
  isNow: (event: string, when: string) => `${event} is now on ${when}.`,
};
