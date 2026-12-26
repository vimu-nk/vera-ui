export const stepsWords = {
  // On a phone, where one line stands for all steps.
  allDone: "All Done",
  place: (step: number, of: number) => `Step ${step} of ${of}`,
  doneOf: (done: number, of: number) => `${done} of ${of}`,
  optional: "Optional",

  // Read out after the name of a step.
  needsFixing: ", needs fixing",
  done: ", done",
  notStarted: ", not started",
};
