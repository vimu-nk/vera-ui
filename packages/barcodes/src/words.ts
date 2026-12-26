/** Codes that are shown: what is wrong with a value, and what people can do with the picture. */
export const codeWords = {
  // What is wrong with a value. The name is that of the code: "EAN-13".
  nothing: "There is nothing to put in the code yet.",
  /** The sign that doesn't belong there can be a space. */
  digitsOnly: (name: string, sign: string) =>
    `${name} holds digits only. Take out ${sign === " " ? "the space" : `“${sign}”`}.`,
  wrongLength: (name: string, digits: number, given: number) =>
    `${name} has ${digits} digits. This has ${given}.`,
  lastDigit: (right: number, given: string) =>
    `The last digit should be ${right}, not ${given}. Check the number for a typing mistake.`,
  /** What the number is comes from the `gs1` words: "Product Number". */
  lastDigitOf: (what: string, right: number, given: string) =>
    `The last digit of the ${what} should be ${right}, not ${given}.`,
  capitalsOnly: "Code 39 holds capital letters only.",
  notInCode39: (sign: string) => `Code 39 cannot hold “${sign}”. Try Code 128 or a QR Code.`,
  notInCode128: (sign: string) => `Code 128 cannot hold “${sign}”. Try a QR Code.`,
  needsBrackets: "GS1 needs numbers in brackets, such as (01)09521234543213(17)261231.",
  tooLong: "This text is too long for one code. Make it shorter, or put it behind a link.",
  tooLongForQr: "This text is too long for a QR Code. Put it behind a link instead.",
  doesNotFit: "This value does not fit this kind of code.",
  /** On a label. The width is written: "0.12". Square codes can't be swapped for a QR Code. */
  tooFine: (width: string, square: boolean) =>
    `The bars would be ${width} mm wide, too fine for most scanners. Choose a bigger label${square ? "" : ", or a QR Code"}.`,

  // Read out instead of the picture: "EAN-13 of Drill Bits: 4006381333931".
  picture: (kind: string, value: string, label?: string) =>
    `${kind}${label ? ` of ${label}` : ""}: ${value}`,
  qrPicture: (label: string) => `QR code: ${label}`,

  // Under the code.
  copyPicture: "Copy Picture",
  copied: "Copied",
  pictureCopied: "Picture copied",
  notCopied: "The picture could not be copied. Download it instead.",
  download: "Download",
  png: "Picture (PNG)",
  svg: "Drawing for Print (SVG)",
};

/** The names of the codes. Most are the same in every language. */
export const codeKindWords = {
  code128: "Code 128",
  ean13: "EAN-13",
  ean8: "EAN-8",
  itf14: "ITF-14",
  code39: "Code 39",
  "gs1-128": "GS1-128",
  datamatrix: "Data Matrix",
  "gs1-datamatrix": "GS1 Data Matrix",
  pdf417: "PDF417",
  qr: "QR Code",
};

/** What the numbers in brackets mean inside a GS1 code. */
export const gs1Words = {
  shippingUnit: "Shipping Unit",
  product: "Product Number",
  productInside: "Product Inside",
  batch: "Batch",
  madeOn: "Made On",
  paymentDue: "Payment Due",
  packedOn: "Packed On",
  bestBefore: "Best Before",
  sellBy: "Sell By",
  expires: "Expires",
  variant: "Variant",
  serialNumber: "Serial Number",
  count: "Count",
  piecesInside: "Pieces Inside",
  extraProduct: "Extra Product Number",
  customerPart: "Customer Part Number",
  secondSerialNumber: "Second Serial Number",
  purchaseOrder: "Purchase Order",
  consignment: "Consignment",
  shipment: "Shipment",
  shipTo: "Ship To",
  billTo: "Bill To",
  boughtFrom: "Bought From",
  shipFor: "Ship For",
  location: "Location",
  zipCode: "ZIP Code",
  country: "Country of Origin",
  asset: "Asset Number",
  madeAt: "Made At",
  company: "Company Information",
  netWeight: "Net Weight",
  grossWeight: "Gross Weight",
  /** A number that we have no name for. */
  other: (number: string) => `GS1 ${number}`,
};

/** Printing labels. */
export const labelSheetWords = {
  labels: (count: number) => `${count} ${count === 1 ? "Label" : "Labels"}`,
  /** The paper is named by the app: "2 Sheets (24 on A4)". */
  sheets: (count: number, paper: string) =>
    `${count} ${count === 1 ? "Sheet" : "Sheets"} (${paper})`,
  copies: "Copies",
  copiesOfEach: "Copies of Each Label",
  print: "Print",
  willNotScan: (title: string) => `${title} Will Not Scan`,
  someWillNotScan: (count: number) => `${count} Labels Will Not Scan`,
  preview: (title: string) => `Preview of ${title}`,
  startAt: (sticker: number) => `Start at sticker ${sticker}`,
  startHere: "Start Printing Here",
};

/** Scanning with the camera. */
export const codeScannerWords = {
  // On the picture.
  pointAtCode: "Point the camera at a code",
  nothingYet: "Nothing yet. Move closer, or look for more light.",
  checking: "Checking…",
  scanAgain: "Scan Again",
  light: "Light",
  switchCamera: "Switch Camera",
  sound: "Sound",
  /** When the app could not take in the code. */
  notSaved: "That could not be saved. Scan it again.",

  // Under the picture.
  typeCode: "Type the Code",
  typeHint: "Or type the code",
  useCode: "Use Code",
  addCode: "Add Code",
  photo: "Photo of a Code",
  readPhoto: "Read From a Photo",
  nothingInPhoto: "No code found in this photo. Try one that is closer and sharp.",
  photoNotOpened: "This photo could not be opened. Try a JPG or PNG.",

  // In place of the picture.
  looking: "Looking for the Camera",
  starting: "Starting the Camera",
  tryAgain: "Try Again",
  asleep: "Scan With the Camera",
  asleepText: "Your browser asks you first. The picture stays on this device.",
  turnOn: "Turn On Camera",
  blocked: "The Camera Is Blocked",
  blockedText:
    "Allow it for this site in your browser, from the icon beside the address. Then try again.",
  missing: "No Camera Found",
  missingText: "Plug one in and try again, or type the code below.",
  busy: "The Camera Is in Use",
  busyText: "Another app is using it. Close that app, then try again.",
  unsupported: "No Camera Here",
  unsupportedText: "This page cannot use a camera. Type the code below, or read it from a photo.",
  failed: "The Scanner Did Not Load",
  failedText: "Check your connection and try again, or type the code below.",
  resting: "The Camera Is Resting",
  restingText: "It went off to save your battery.",
};

/** A field for a code. */
export const scanFieldWords = {
  scan: "Scan a Code",
  /** Read out after a scan. */
  entered: (code: string) => `${code} entered`,
};

/** Checking things against a list. */
export const scanListWords = {
  /** What one piece is called, and what several are. */
  item: "item",
  items: "items",
  /** The number in front rolls when it changes, so it comes as a slot to put somewhere. */
  foundOf: (found: string, expected: number, noun: string) => `${found} of ${expected} ${noun}`,
  countOf: (count: string, quantity: number) => `${count} of ${quantity}`,
  list: "Items",
  show: "Show",
  all: "All",
  missing: "Missing",
  found: "Found",
  extra: "Extra",

  // When the list has nothing to show.
  noItems: "There is nothing on this list.",
  noneMissing: "Nothing is missing. Everything is here.",
  noneFound: "Nothing found yet. Scan the first one.",
  noneExtra: "Nothing extra.",

  // How it stands with one thing.
  notOnList: "Not on the List",
  tooMany: (count: number) => `${count} Too Many`,
  complete: "Complete",
  toFind: (count: number) => `${count} to Find`,
  notFound: "Not Found Yet",
  oneLess: "One Less",
  oneLessOf: (name: string) => `One Less of ${name}`,
  oneMore: "One More",
  oneMoreOf: (name: string) => `One More of ${name}`,
  remove: "Remove",
  removeNamed: (name: string) => `Remove ${name}`,

  // The answer to a scan.
  codeNotOnList: (code: string) => `${code} is not on the list`,
  alreadyScanned: (name: string) => `${name} was scanned already`,
  alreadyComplete: (name: string, quantity: number) =>
    `${name} is complete, all ${quantity} are here`,
  counted: (name: string, count: number, quantity: number) => `${name}, ${count} of ${quantity}`,
  undo: "Undo",
  takenBack: "Last scan taken back",
};

/** Every word in codes and scanning, in English, by part: the starting point for a translation. */
export const englishBarcodeWords = {
  codes: codeWords,
  codeKinds: codeKindWords,
  gs1: gs1Words,
  labelSheet: labelSheetWords,
  codeScanner: codeScannerWords,
  scanField: scanFieldWords,
  scanList: scanListWords,
};

type PartWords = typeof englishBarcodeWords;
declare module "@vera-ui/react/words" {
  interface VeraWords extends PartWords {}
}
