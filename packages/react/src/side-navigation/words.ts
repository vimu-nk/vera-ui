export const sideNavigationWords = {
  /** Names it for screen readers, and titles the panel on a phone. */
  label: "Main",
  filter: "Filter Pages",
  noMatch: (query: string) => `No pages match “${query}”.`,
  closeMenu: "Close Menu",
  /** Names the edge that people drag. */
  resize: "Resize Navigation",
  /** Read out after a link that leaves the app. */
  newTab: "(opens in a new tab)",
  /** The page of a group itself, in the menu of a folded navigation. */
  overview: "Overview",
  showPages: (group: string) => `Show ${group} Pages`,
  hidePages: (group: string) => `Hide ${group} Pages`,
  /** Name the button that folds a Secondary Navigation. Get its title. */
  open: (title: string) => `Open ${title}`,
  fold: (title: string) => `Fold ${title}`,
  /** On a phone, in a Secondary Navigation with no page chosen. */
  choosePage: "Choose a Page",
};
