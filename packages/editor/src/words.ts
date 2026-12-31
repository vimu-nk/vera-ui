/** Showing a text that was written in the editor. */
export const richTextWords = {
  // Read out.
  opensNewTab: "(opens in a new tab)",
  noValue: "has no value",
  /** After the reader's own name. */
  you: "(you)",
  done: "Done:",
  toDo: "To do:",
  table: "Table",
};

/** Writing a text. The Message Box uses these too. */
export const richTextEditorWords = {
  placeholder: "Write something",
  /** Names the box when nothing else does. */
  text: "Text",
  helpInsert: "Type / on an empty line to insert something.",
  help: "Press Alt and F10 for the tools. Press Escape and then Tab to leave the text.",
  emptyItem: "Empty item",
  /** The number is there for the plural, and written: "1,200 characters left". */
  charactersLeft: (count: number, written: string) =>
    `${written} ${count === 1 ? "character" : "characters"} left`,
  charactersTooMany: (count: number, written: string) =>
    `${written} ${count === 1 ? "character" : "characters"} too many`,

  // The toolbar.
  tools: "Text Tools",
  textStyle: (style: string) => `Text Style: ${style}`,
  heading: "Heading",
  subheading: "Subheading",
  smallHeading: "Small Heading",
  quote: "Quote",
  codeBlock: "Code Block",
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strikethrough: "Strikethrough",
  code: "Code",
  /** The menu with underline, strikethrough and code. */
  formatting: "Formatting",
  link: "Link",
  /** The menu with both kinds of lists. */
  lists: "Lists",
  bulletList: "Bullet List",
  numberedList: "Numbered List",
  checklist: "Checklist",
  /** The button that opens the list of things to put in. / opens it too. */
  insert: "Insert",
  divider: "Divider",
  /** The size of a new table. */
  tableSize: (columns: number, rows: number) =>
    `${columns} ${columns === 1 ? "Column" : "Columns"}, ${rows} ${rows === 1 ? "Row" : "Rows"}`,
  insertTable: "Insert Table",
  insertPicture: "Insert Picture",
  insertDivider: "Insert Divider",
  undo: "Undo",
  redo: "Redo",

  // Tools for a link.
  linkTools: "Link Tools",
  change: "Change",
  openLink: "Open Link",
  removeLink: "Remove Link",
  linkWords: "Words",
  address: "Address",
  addressHint: "Web or email address",
  wrongAddress: "Enter an address such as example.com/help or name@company.com.",
  save: "Save",
  addLink: "Add Link",
  cancel: "Cancel",

  // Tools for a picture.
  picture: "Picture",
  pictureTools: "Picture Tools",
  pictureShows: "What the Picture Shows",
  pictureShowsHint: "What it shows, for people who can't see it",
  pictureSize: "Picture Size",
  small: "Small",
  medium: "Medium",
  full: "Full",
  removePicture: "Remove Picture",
  choosePictures: "Choose Pictures",
  uploading: "Uploading",
  uploadingFile: (file: string) => `Uploading ${file}`,
  /** Read out when it has arrived. */
  uploaded: (file: string) => `${file} uploaded.`,
  notUploaded: "The picture didn't upload.",
  tryAgain: "Try Again",
  remove: "Remove",
  noPicture: "This picture can't be shown.",

  // Tools for a table.
  table: "Table",
  tableTools: "Table Tools",
  addRowAbove: "Add Row Above",
  addRowBelow: "Add Row Below",
  addColumnBefore: "Add Column Before",
  addColumnAfter: "Add Column After",
  removeRow: "Remove Row",
  removeColumn: "Remove Column",
  removeTable: "Remove Table",

  // The list beside the cursor, for names and fields.
  fields: "Fields",
  searching: "Searching…",
  noMatch: (search: string) => `Nothing matches “${search}”.`,
  nothingToChoose: "There is nothing to choose from.",
  // Read out.
  nothingFound: "Nothing found.",
  found: (list: string, count: number) => `${list}, ${count} found.`,
};

/** A comment or a message. */
export const messageBoxWords = {
  label: "Message",
  /** Above a note for the own team. */
  onlyYourTeam: "Only your team sees this",
  placeholder: "Write a message",
  send: "Send",
  cancel: "Cancel",
  draftSaved: "Draft saved",
  /** What can be mentioned is named by the app: "Mention People". */
  mention: (what: string) => `Mention ${what}`,
  helpEnter: "Press Enter to send, and Shift with Enter for a new line.",
  help: "Press Control and Enter to send.",

  // Files.
  files: "Files",
  addFiles: "Add Files",
  chooseFiles: "Choose Files",
  removeFile: (file: string) => `Remove ${file}`,
  wrongKind: (file: string) => `${file} is not a kind of file you can add here.`,
  /** The size is written: "10 MB". */
  tooLarge: (file: string, most: string) => `${file} is too large. Files can be up to ${most}.`,
  // Read out.
  fileAdded: (file: string) => `${file} added.`,
  filesAdded: (count: number) => `${count} files added.`,
  fileRemoved: (file: string) => `${file} removed.`,

  notSent: "It didn't send. Everything is still here, so you can try again.",
  /** Read out. */
  notSentShort: "The message didn't send.",
};

/** A letter with blanks. */
export const templateEditorWords = {
  view: "View",
  write: "Write",
  preview: "Preview",
  /** In front of the choice of a person. */
  previewFor: "For",
  previewForLabel: "Preview For",
  insertField: "Insert Field",
  noText: "There is no text yet.",

  // Under the text.
  /** Stands for the name of the person when nobody is chosen. */
  thisPreview: "this preview",
  allFilled: (fields: number, person: string) => `All ${fields} fields have a value for ${person}.`,
  noValueFor: (person: string, fields: string) => `No value for ${person}: ${fields}.`,
  fieldsUsed: (fields: number) => `${fields} ${fields === 1 ? "field" : "fields"} in this text.`,
  peopleLacking: (people: number, all: number) =>
    `${people} of ${all} people ${people === 1 ? "has" : "have"} a blank without a value.`,
};

/** Every word in the editor, in English, by part: the starting point for a translation. */
export const englishEditorWords = {
  richText: richTextWords,
  richTextEditor: richTextEditorWords,
  messageBox: messageBoxWords,
  templateEditor: templateEditorWords,
};

type PartWords = typeof englishEditorWords;
declare module "@vera-ui/react/words" {
  interface VeraWords extends PartWords {}
}
