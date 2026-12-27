export const photoEditorWords = {
  add: "Add Photo",
  change: "Change Photo",
  remove: "Remove Photo",
  addPortrait: "Make a Portrait",
  changePortrait: "Change Portrait",
  removePortrait: "Remove Portrait",

  // The window.
  title: "Adjust Photo",
  /** Names the photo that people move, for screen readers. */
  photo: "Photo",
  help: "Drag the photo, or press a spot to bring it to the middle.",
  /** Read out after the help. */
  keys: "Arrow keys move the photo. Plus and minus zoom.",
  zoom: "Zoom",
  rotate: "Rotate",
  /** Above the small copies, in the sizes that other people see. */
  preview: "How It Looks",
  cancel: "Cancel",
  save: "Save Photo",

  // The window for a portrait.
  portraitTitle: "Your Portrait",
  savePortrait: "Save Portrait",

  // What went wrong.
  notAPicture: "This file can't be opened as a photo. Try a JPG or PNG.",
  tooLarge: (max: string) => `This photo is larger than ${max}.`,
  notSaved: "The photo wasn't saved. Try again.",
  portraitNotSaved: "The portrait wasn't saved. Try again.",

  // Read out after a change.
  wasSaved: "Photo saved.",
  wasRemoved: "Photo removed.",
  portraitWasSaved: "Portrait saved.",
  portraitWasRemoved: "Portrait removed.",
};
