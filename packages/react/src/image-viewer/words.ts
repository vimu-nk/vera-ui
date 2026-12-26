export const imageViewerWords = {
  /** Names the buttons at the top for screen readers. */
  tools: "Picture Tools",
  position: (picture: number, of: number) => `${picture} of ${of}`,
  zoomIn: "Zoom In",
  zoomOut: "Zoom Out",
  rotate: "Rotate",
  download: "Download",
  close: "Close",
  previous: "Previous Picture",
  next: "Next Picture",
  loading: "Loading",
  failed: "This picture couldn't load.",
  tryAgain: "Try Again",

  // The small pictures on the page. The last one stands for all that don't fit.
  more: (picture: string, more: number) => `${picture}, +${more} more pictures`,
};
