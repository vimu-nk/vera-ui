export const errorPageWords = {
  notFound: "We Can't Find That Page",
  notFoundText: "It may have moved, or the link has a mistake in it.",
  noAccess: "You Can't Open This Page",
  noAccessText: "It is there, but only some people can see it.",
  error: "We Couldn't Load This Page",
  errorText: "The problem is on our side. Try again in a moment.",
  maintenance: "We'll Be Back Soon",
  maintenanceText: "We are updating the app. You don't have to do anything.",
  goHome: "Go to Home",
  tryAgain: "Try Again",
  askForAccess: "Ask for Access",
  /** After somebody asked for access. */
  asked: "We Passed Your Question On",
  askedText: "We'll tell you when there is an answer.",
  /** Copies the number that support asks for. */
  copyReference: (reference: string) => `Copy ${reference}`,
  /** Over the clock that runs down to the end of the maintenance. */
  readyAgain: "Ready Again",
};
