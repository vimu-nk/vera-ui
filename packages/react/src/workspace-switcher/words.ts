export const workspaceSwitcherWords = {
  /** What people switch between, when the app doesn't say. */
  label: "Workspace",
  /** What it is, and which one is open: "Workspace: Northline". */
  chosen: (label: string, name: string) => `${label}: ${name}`,
  /** Read out after the open one. */
  current: "(current)",
  find: (label: string) => `Find a ${label}`,
  noMatches: "No matches. Try another word.",
};
