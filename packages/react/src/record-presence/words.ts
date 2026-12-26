export const recordPresenceWords = {
  /** Beside the faces: "Diana is editing Pay Details". */
  isEditing: (name: string, part?: string) => `${name} is editing${part ? ` ${part}` : ""}`,
  areEditing: (one: string, other: string) => `${one} and ${other} are editing`,
  manyEditing: (count: number) => `${count} people are editing`,
  here: (count: number) => `${count} ${count === 1 ? "Other Person" : "Others"} Here`,
  /** Under a name in the list: "Editing Pay Details". */
  editing: (part?: string) => (part ? `Editing ${part}` : "Editing"),
  looking: "Looking",
};

export const editConflictWords = {
  title: (name: string) => `${name} Changed This Too`,
  /** `ago` is when they saved: "2 min ago". */
  description: (name: string, ago?: string) =>
    `${name} saved while you were editing${ago === undefined ? "" : `, ${ago}`}. Choose what to keep where you both changed the same thing.`,
  left: (count: number) => (count > 0 ? `${count} left to choose` : "All chosen"),
  back: "Back to Editing",
  save: "Save Changes",
  keepMine: "Keep All Mine",
  takeTheirs: (name: string) => `Take All of ${name}'s`,

  // One field that both changed.
  before: (value: string) => `Before: ${value}`,
  yours: "Yours",
  theirs: (name: string) => `${name}'s`,
  cleared: "Cleared",

  // What only the other person changed.
  alsoChanged: (name: string) => `${name} Also Changed`,
  notTouched: (count: number) =>
    count === 1 ? "You didn't touch this, so it stays." : "You didn't touch these, so they stay.",
};
