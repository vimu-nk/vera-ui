/** Every map, and what is on it. */
export const mapWords = {
  // The keys on the map.
  zoomIn: "Zoom In",
  zoomOut: "Zoom Out",
  showEverything: "Show Everything",
  moveWithArrows: "Move With Arrows",
  moveUp: "Move Up",
  moveLeft: "Move Left",
  moveRight: "Move Right",
  moveDown: "Move Down",
  fullScreen: "Full Screen",
  close: "Close",

  // The key: what is on the map, and a way to hide it.
  key: "On the Map",
  lastKind: "At least one of them stays on the map.",

  // Shown for a moment when somebody scrolls over the map.
  twoFingers: "Use two fingers to move the map.",
  /** The key is "Ctrl" or "⌘". */
  holdToZoom: (key: string) => `Hold ${key} while you scroll to zoom the map.`,

  // Read out.
  /** What the arrow keys move. */
  map: "Map",
  help: "Arrow keys move the map, plus and minus change how close it is, and 0 shows everything.",
  helpEnter: "Enter chooses the middle of the map.",
  places: "Places",
  routesAndAreas: "Routes and Areas",
  /** Names the map inside a bigger part: "Trucks on the Map". */
  onTheMap: (label: string) => `${label} on the Map`,

  // Places that are close together. The titles are written, up to six of them.
  closeTogether: (count: number, titles: string, more: boolean) =>
    `${count} places close together: ${titles}${more ? " and more" : ""}`,
  needAttention: (count: number) => `${count} need attention`,
  placesHere: (count: number) => `${count} Places Here`,
  groupHint: (count: number) => `${count} Places\nPress to Look Closer`,

  // How old a position is.
  /** The time is written: "Position from 5 minutes ago". */
  positionFrom: (ago: string) => `Position from ${ago}`,
  /** In the middle of a line that is read out. */
  positionFromInside: (ago: string) => `position from ${ago}`,
  /** The age is written: "Position is 25 min old". */
  positionIsOld: (age: string) => `Position is ${age} old`,
  old: (age: string) => `${age} old`,

  // Streets.
  noStreets: "Streets could not load.",
  tryAgain: "Try Again",

  // Lengths and speeds. The number is written.
  kilometers: (amount: string) => `${amount} km`,
  meters: (amount: string) => `${amount} m`,
  miles: (amount: string) => `${amount} mi`,
  feet: (amount: string) => `${amount} ft`,
  kilometersAnHour: (speed: string) => `${speed} km/h`,
  milesAnHour: (speed: string) => `${speed} mph`,
};

/** A map with a list of the same places. */
export const mapWithListWords = {
  /** What the places are called, when the app doesn't say. */
  noun: "Places",
  search: (noun: string) => `Search ${noun}`,
  onlyShown: "Only What the Map Shows",
  /** The number in front rolls when it changes, so it comes as a slot to put somewhere. */
  shownOf: (shown: string, total: number) => `${shown} of ${total}`,
  noneHere: (noun: string) => `No ${noun} Here`,
  showAll: (noun: string) => `Show All ${noun}`,
  noMatch: "Nothing fits the search.",
  moveTheMap: "Move the map, or show everything again.",
};

/** A trip, played again. */
export const journeyPlaybackWords = {
  play: "Play",
  pause: "Pause",
  playAgain: "Play Again",
  follow: "Follow",
  pace: "Speed of the Playback",
  slow: "Slow",
  normal: "Normal",
  fast: "Fast",
  time: "Time on the Trip",

  // Where it is.
  at: (stop: string) => `At ${stop}`,
  between: (from: string, to: string) => `${from} to ${to}`,
  onTheWayTo: (stop: string) => `On the Way to ${stop}`,
  onTheWay: "On the Way",
  standing: "Standing",
  /** In the middle of a line that is read out. */
  standingInside: "standing",

  // The lines on the map.
  planned: "Planned way",
  ahead: "Still to come",
  driven: "Driven",

  // The stops. The length is written: "25 min".
  stops: "Stops",
  stood: (length: string) => `Stood ${length}`,
  onTime: "On time",
  late: (length: string) => `${length} late`,
  early: (length: string) => `${length} early`,
  /** On the map, as a status. */
  lateStatus: (length: string) => `${length} Late`,

  // Under the strip.
  speed: "Speed",
  stop: "Stop",
  lateArrival: "Late Arrival",
  /** The speed is written: "Limit 80 km/h". */
  limit: (speed: string) => `Limit ${speed}`,
  overTheLimit: "Over the Limit",
  /** Everything is written: "212 km, 3 h driving, 45 min standing. Times in EST." */
  summary: (distance: string, driving: string, standing: string, zone: string) =>
    `${distance}, ${driving} driving, ${standing} standing. Times in ${zone}.`,
};

/** Choosing a spot on the map. */
export const locationPickerWords = {
  placeholder: "Search for an Address",
  // In the list of the search.
  typeMore: "Type a street, a town or a name.",
  noMatch: "No address like this. Press the spot on the map instead.",
  searchFailed: "The search does not answer. Press the spot on the map instead.",

  // Under the map.
  start: "Search, or press the spot on the map.",
  looking: "Looking up the address…",
  useMyLocation: "Use My Location",
  noLocation:
    "Your location is not available. Search for the address, or press the spot on the map.",
  removePin: "Remove Pin",

  // The pin. The place is an address, or the position in degrees.
  pinHint: "Drag, or Move With the Arrow Keys",
  pinAt: (place: string) => `Pin at ${place}`,
  pinHelp: "Move it with the arrow keys.",

  // Letters after the degrees.
  north: "N",
  south: "S",
  east: "E",
  west: "W",
};

/** Drawing an area on the map. */
export const areaEditorWords = {
  // On the map.
  tools: "Tools",
  shape: "Shape",
  circle: "Circle",
  undo: "Undo",

  // Under the map.
  name: "Name",
  save: "Save Area",
  /** The number is written, in the units of the app: "Size 42.5 km²". */
  size: (size: string) => `Size ${size}`,
  squareKilometers: (amount: string) => `${amount} km²`,
  squareMiles: (amount: string) => `${amount} mi²`,
  startShape: "Press the map to set the corners, at least three.",
  startCircle: "Press the map to set the middle of the circle.",

  // What is still missing.
  noName: "Give the area a name.",
  crosses: "The border crosses itself. Move a corner so that it goes around once.",

  // The handles.
  corner: (number: number, count: number) => `Corner ${number} of ${count}`,
  cornerHelp: "Move it with the arrow keys. Delete removes it.",
  addAfter: (number: number) => `Add a Corner After Corner ${number}`,
  middle: "Middle of the Circle",
  edge: "Edge of the Circle",
  edgeHelp: "The arrow keys make the circle larger or smaller.",
  middleHelp: "Move it with the arrow keys.",
};

/** Every word in the maps, in English, by part: the starting point for a translation. */
export const englishMapWords = {
  map: mapWords,
  mapWithList: mapWithListWords,
  journeyPlayback: journeyPlaybackWords,
  locationPicker: locationPickerWords,
  areaEditor: areaEditorWords,
};

type MapPartWords = typeof englishMapWords;
declare module "@vera-ui/react/words" {
  interface VeraWords extends MapPartWords {}
}
