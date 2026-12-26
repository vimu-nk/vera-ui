export const approvalTrailWords = {
  // Where all of it stands, and a stage.
  approved: "Approved",
  declined: "Declined",
  waiting: "Waiting",
  todo: "Not Started",
  stopped: "Not Needed",

  // The line on top. `who` is one name or the words below.
  waitingFor: (who: string) => `Waiting for ${who}`,
  waitingForAny: (people: number) => `Waiting for any one of ${people} people`,
  declinedBy: (person: string) => `Declined by ${person}`,
  two: (first: string, second: string) => `${first} and ${second}`,
  many: (first: string, others: number) => `${first} and ${others} others`,

  // How many of a stage have to agree.
  allMust: (people: number) => `All ${people} must approve`,
  anyOf: (people: number) => `Any one of ${people}`,
  someMust: (needed: number, people: number) => `${needed} of ${people} must approve`,

  // One person.
  waitingDays: (days: number) => `Waiting ${days} ${days === 1 ? "day" : "days"}`,
  notNeeded: "Not needed",
  /** After "Approved", when somebody did it for another person. */
  onBehalfOf: (person: string) => `for ${person}`,
  remind: "Remind",
  reminded: "Reminded",
};
