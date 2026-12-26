export const wizardWords = {
  // The last step, where people read it all once more.
  review: "Review",
  reviewTitle: "Check Your Answers",
  reviewText: "Read it once more. You can still change every part.",
  change: "Change",
  changeStep: (step: string) => `Change ${step}`,
  skipped: "You skipped this step.",

  // The buttons.
  back: "Back",
  continue: "Continue",
  backToReview: "Back to Review",
  skip: "Skip This Step",
  saveDraft: "Save Draft",

  draftSaved: (ago: string) => `Draft saved ${ago}`,
  draftFailed: "The draft couldn't be saved. Your answers are still here.",
  needsAttention: "This Step Needs Attention",
  failed: "This didn't go through. Try again in a moment.",
  checkFailed: "We couldn't check this step. Try again in a moment.",
};
