export const showMoreWords = {
  more: "Show More",
  less: "Show Less",
  /** The button under a list: "Show 12 More Files". */
  moreOf: (count: string, noun?: string) => `Show ${count} More${noun ? ` ${noun}` : ""}`,
};
