export const orgChartWords = {
  /** What the numbers count. */
  unit: "people",
  /** In place of a name. */
  vacant: "Vacant",
  vacantRole: (role: string) => `Vacant, ${role}`,

  // The line on top.
  find: "Find a Person",
  findPlaceholder: "Find a person or a role",
  nobodyFound: "Nobody has that name or role.",
  showEveryone: "Show Everyone",
  zoomIn: "Zoom In",
  zoomOut: "Zoom Out",
  fitToWidth: "Fit to Width",

  empty: "Nobody Here Yet",
  emptyText: "People show up here once they have a role.",

  // The button under a person.
  openTeam: "Open the Team",
  foldTeam: "Fold the Team",
  size: (people: number, unit: string, vacant: number) =>
    `${people} ${unit}${vacant > 0 ? `, ${vacant} vacant` : ""}`,

  // The details of a person.
  vacantPosition: "Vacant Position",
  showTeam: "Show Only This Team",
  reportsTo: (person: string) => `Reports to ${person}.`,
  alsoReportsTo: (people: readonly string[]) => `Also reports to ${people.join(" and ")}.`,
  team: (reports: number, people: number, unit: string, vacant: number) =>
    `${reports} report directly, ${people} ${unit} in the whole team${vacant > 0 ? `, ${vacant} vacant` : ""}.`,

  // What screen readers hear.
  below: (people: number, unit: string) => `${people} ${unit} below`,
  vacantBelow: (vacant: number) => `${vacant} vacant`,
  opened: (reports: number, person: string) => `${reports} report to ${person}.`,
  folded: "Folded.",
};
