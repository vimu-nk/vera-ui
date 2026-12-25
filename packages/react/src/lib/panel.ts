/** Height that opens and closes with a Base UI collapsible or accordion panel. */
export const panelMotion = [
  "overflow-hidden transition-[height,opacity] duration-moderate-02 ease-productive-standard",
  "data-[starting-style]:h-0 data-[starting-style]:opacity-0 data-[ending-style]:h-0 data-[ending-style]:opacity-0",
  "[&[hidden]:not([hidden='until-found'])]:hidden reduced-motion:transition-none",
].join(" ");

/** The caret beside a title: points right when closed and down when open. */
export const caretMotion =
  "inline-flex shrink-0 transition-[rotate] duration-moderate-01 ease-productive-standard reduced-motion:transition-none";
