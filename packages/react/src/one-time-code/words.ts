export const oneTimeCodeWords = {
  /** Names each box for screen readers. */
  character: (place: number, of: number) => `Character ${place} of ${of}`,

  // Under the boxes, while the app checks the code and after.
  checking: "Checking the code…",
  accepted: "Code accepted",
  wrong: "This code doesn't match. Check it and try again.",
};
