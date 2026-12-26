/**
 * Every word in the signature parts, in English. Change them with `words` on a FormatProvider:
 * `{ signature: { sign: "Unterschreiben" } }`.
 */
export const signatureWords = {
  /** Names a signature, when the app doesn't. */
  signature: "Signature",

  // Signing.
  howToSign: "How to Sign",
  draw: "Draw",
  type: "Type",
  undoStroke: "Undo Last Stroke",
  strokeUndone: "Last stroke taken back",
  clear: "Clear",
  cleared: "Signature cleared",
  signOnLine: "Sign on the line",
  fullName: "Full Name",
  nameHint: "Your full name",
  nameAppears: "Your name appears here",
  typeAbove: "Type your name above",
  /** Read out for the paper. "Type" is the word from above. */
  signedPad: (label: string) => `${label}, signed`,
  emptyPad: (label: string) => `${label}, empty. To use the keyboard, choose Type.`,

  // A signature among other fields.
  signHere: "Sign Here",
  signAgain: "Sign Again",
  remove: "Remove",
  removed: "Signature removed",
  cancel: "Cancel",
  use: "Use Signature",

  // What is wrong.
  signFirst: "Sign here first.",
  typeFullName: "Type your full name to sign.",
  tooShort: "That is very short for a signature. Sign again, or type your name.",
  enterName: "Enter your full name.",
  checkToSign: "Check this to sign.",
  /** The label is what the app asks for: "Company". */
  enterRole: (label: string) => `Enter your ${label.toLowerCase()}.`,
  sayWhy: "Say why in a few words.",
  notSaved: "Not Saved",
  notSavedText: "Check your connection and try again. Everything you entered is still here.",

  // Signing a statement, or saying no.
  consent: "I have read this and I agree.",
  sign: "Sign",
  decline: "Decline",
  declineToSign: "Decline to Sign",
  whyNot: "Why Not?",
  backToSigning: "Back to Signing",

  // The record of it.
  signatureOf: (name: string) => `Signature of ${name}`,
  signedBy: (name: string) => `Signed by ${name}`,
  declinedBy: (name: string) => `Declined by ${name}`,
  declined: "Declined",
  whatWasAgreed: "What Was Agreed",
  whatWasAsked: "What Was Asked",
};

declare module "@vera-ui/react/words" {
  interface VeraWords {
    signature: typeof signatureWords;
  }
}
