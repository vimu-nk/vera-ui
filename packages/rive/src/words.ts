/**
 * Every word in the animation player, in English. Change them with `words` on a FormatProvider:
 * `{ rive: { failed: "Die Animation fehlt." } }`.
 */
export const riveWords = {
  failed: "This animation didn't load.",
  /** The label is what the animation shows, when the app says so. */
  play: (label?: string) => (label ? `Play: ${label}` : "Play Animation"),
  pause: (label?: string) => (label ? `Pause: ${label}` : "Pause Animation"),
};

declare module "@vera-ui/react/words" {
  interface VeraWords {
    rive: typeof riveWords;
  }
}
