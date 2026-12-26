export const agingBarWords = {
  // The steps that `ageSteps` makes.
  notDue: "Not Due",
  upTo: (days: number) => `Up to ${days} Days`,
  fromTo: (first: number, last: number) => `${first} to ${last} Days`,
  over: (days: number) => `Over ${days} Days`,

  /** What `count` counts, for one and for more. */
  unit: ["item", "items"] as readonly [string, string],
};
