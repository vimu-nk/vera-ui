/** Country names that need "the" in a sentence, such as the United States. */
const WITH_THE =
  /^(?:United |Isle )|(?:Islands|Republic|Territories|Emirates)$|^(?:Bahamas|Comoros|Gambia|Maldives|Netherlands|Philippines|Seychelles|Vatican)/;
const forCountry = (country?: string) =>
  country ? ` for ${WITH_THE.test(country) ? "the " : ""}${country}` : "";

/**
 * Every word in the phone parts, in English. Change them with `words` on a FormatProvider:
 * `{ phone: { change: "Ändern" } }`.
 */
export const phoneWords = {
  // Choosing a country.
  chooseCountry: "Choose a Country",
  countries: "Countries",
  suggested: "Suggested",
  allCountries: "All Countries",
  search: "Search Countries",
  searchHint: "Country or letters",
  searchHintDial: "Country, letters or code",
  noMatch: (search: string) => `No country matches “${search}”.`,
  /** Names the button in front of a number: "Country: Canada, +1". */
  country: (name: string, dial: string) => `Country: ${name}, +${dial}`,

  // What is wrong with a number.
  tooShort: (country?: string) => `This number is too short${forCountry(country)}.`,
  tooLong: (country?: string) => `This number is too long${forCountry(country)}.`,
  noSuchCode: "No country uses this code. Check the digits after the +.",
  unreadable: "This isn't a phone number we can read. Use digits, and spaces if you like.",
  notAllowed: (country: string) => `Numbers from this country can't be used here: ${country}.`,
  unusual: "The first digits are unusual, so please check them.",

  // Showing a number.
  extension: "Extension",
  /** In front of the place for an extension. */
  extensionShort: "ext.",
  /** After a number: "ext. 204". */
  withExtension: (digits: string) => `ext. ${digits}`,
  call: (number: string) => `Call ${number}`,
  /** The label is what the app calls the number: "Mobile". */
  copy: (label?: string) => (label ? `Copy ${label} Number` : "Copy Number"),

  // Checking a number with a code.
  mobileNumber: "Mobile Number",
  textMe: "Text Me a Code",
  callMe: "Call Me Instead",
  sendAgain: "Send a New Code",
  enterFirst: (label: string) => `Enter your ${label.toLowerCase()} first.`,
  sentTo: (number: string) => `We sent a code to ${number}.`,
  calling: (number: string) => `We are calling ${number}.`,
  code: "Code",
  checking: "Checking the code…",
  /** The time is a countdown: "0:24". */
  askAgainIn: (time: string) => `Nothing yet? You can ask again in ${time}.`,
  /** Read out for the word Change behind the number. */
  changeNumber: "Change Number",
  change: "Change",
  verified: (label: string) => `${label}, verified`,
  notSent: "The code didn't go out. Try again in a moment.",
  wrongCode: "That code isn't right. Check the newest message and try again.",
  // Read out.
  codeSent: "We sent you a code.",
  codeCalling: "We are calling you with a code.",
  askAgainNow: "You can ask for a new code now.",
  nowVerified: "Your number is verified.",
};

declare module "@vera-ui/react/words" {
  interface VeraWords {
    phone: typeof phoneWords;
  }
}
