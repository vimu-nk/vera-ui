export const tagInputWords = {
  remove: (tag: string) => `Remove ${tag}`,
  tooMany: (max: number) => `You can add up to ${max} ${max === 1 ? "item" : "items"}.`,
  alreadyAdded: (tag: string) => `${tag} is already added.`,

  // Read out after a change.
  added: (tags: string) => `Added ${tags}.`,
  removed: (tag: string) => `Removed ${tag}.`,
};
