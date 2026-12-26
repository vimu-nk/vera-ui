export const inlineEditWords = {
  /** In place of an empty value. */
  add: (label: string) => `Add ${label}`,
  notSet: "Not Set",
  save: (label: string) => `Save ${label}`,
  cancel: (label: string) => `Cancel ${label}`,

  // The hints beside the two buttons, with their keys.
  saveHint: "Save (Enter)",
  saveHintMultiline: "Save (Ctrl Enter)",
  cancelHint: "Cancel (Esc)",

  failed: "This couldn't be saved. Try again in a moment.",

  // What screen readers hear.
  edit: (label: string) => `Edit ${label}:`,
  saving: "(saving)",
  saved: (label: string) => `${label} saved.`,
};
