export const saveBarWords = {
  /** Names it for screen readers. */
  label: "Unsaved Changes",
  unsaved: "You have unsaved changes.",
  unsavedCount: (changes: number) => `${changes} unsaved ${changes === 1 ? "change" : "changes"}.`,
  save: "Save Changes",
  discard: "Discard",
};
