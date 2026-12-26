export const sessionTimeoutWords = {
  title: "Are You Still There?",
  /** `time` is a clock that counts down, such as "1:59". */
  description: (time: string) =>
    `For your security, we’ll sign you out in ${time} because there’s been no activity. Anything you haven’t saved may be lost.`,
  staySignedIn: "Stay Signed In",
  signOut: "Sign Out",
  /** Read out now and then: "You’ll be signed out in 2 minutes." */
  signedOutIn: (seconds: number) => {
    const minutes = Math.round(seconds / 60);
    const time =
      seconds < 60 ? `${seconds} seconds` : `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
    return `You’ll be signed out in ${time}.`;
  },
};
