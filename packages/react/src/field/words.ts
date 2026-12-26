export const fieldWords = {
  /** After the label of a field that people can leave empty. */
  optional: "(Optional)",
  /** Under a field that was left empty. */
  required: (label: string) => `${label} is required.`,
};
