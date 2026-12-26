export const countdownWords = {
  // The short units beside the numbers.
  day: "d",
  hour: "h",
  minute: "min",
  second: "s",

  // The same, read out.
  days: (count: number) => `${count} ${count === 1 ? "day" : "days"}`,
  hours: (count: number) => `${count} ${count === 1 ? "hour" : "hours"}`,
  minutes: (count: number) => `${count} ${count === 1 ? "minute" : "minutes"}`,
  seconds: (count: number) => `${count} ${count === 1 ? "second" : "seconds"}`,
  and: (first: string, second: string) => `${first} and ${second}`,

  // Around the time.
  left: (time: string) => `${time} left`,
  late: (time: string) => `Over by ${time}`,
  done: (time: string) => `Done with ${time} left`,
  doneLate: (time: string) => `Done late by ${time}`,

  // Under it. `date` is written out in full.
  due: (date: string) => `Due ${date}`,
  wasDue: (date: string) => `Was due ${date}`,
  paused: (reason: string) => `Paused: ${reason}.`,

  // After the name of a stage.
  stageDone: "done",
  stageMissed: (time: string) => `missed by ${time}`,
  stageIn: (time: string) => `in ${time}`,

  // Read out when it happens.
  timeIsUp: (label: string) => `${label}: time is up.`,
  runningShort: (label: string) => `${label}: running short.`,
};
