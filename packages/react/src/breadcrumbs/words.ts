export const breadcrumbsWords = {
  /** Names it for screen readers. */
  label: "Breadcrumbs",
  /** On a phone, the link to the level above. */
  backTo: (page: string) => `Back to ${page}`,
  showMore: (levels: number) => `Show ${levels} More Levels`,
  /** Names the arrow that lists the neighbors of a level. */
  othersBeside: (page: string) => `Others Beside ${page}`,
};
