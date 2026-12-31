const day = (count: number) => (count === 1 ? "day" : "days");
const Day = (count: number) => (count === 1 ? "Day" : "Days");
const container = (count: number) => (count === 1 ? "container" : "containers");
const reefer = (count: number) => (count === 1 ? "reefer" : "reefers");

/** What several shipping parts say. Numbers, weights and times arrive written. */
export const shippingWords = {
  // How long something takes: "2 d 4 h", "6 h 30 min", "45 min".
  days: (days: number, hours: number) => `${days} d${hours ? ` ${hours} h` : ""}`,
  hours: (hours: number, minutes: number) => `${hours} h${minutes ? ` ${minutes} min` : ""}`,
  minutes: (minutes: number) => `${minutes} min`,

  // Units.
  tonnes: (weight: string) => `${weight} t`,
  meters: (length: string) => `${length} m`,
  feet: (length: string) => `${length} ft`,

  /** Joins the last two names of a list: "New York, Houston and Oakland". */
  and: (names: string, last: string) => `${names} and ${last}`,
  of: (part: string, whole: string) => `${part} of ${whole}`,
  bay: (bay: string) => `Bay ${bay}`,
  containers: "Containers",
  containerCount: (count: number, written: string) => `${written} ${container(count)}`,
  ports: "Ports",
  voyage: (voyage: string) => `Voyage ${voyage}`,

  // Against the plan.
  onTime: "On Time",
  late: (time: string) => `${time} Late`,
  early: (time: string) => `${time} Early`,
  skipped: "Skipped",
  canceled: "Canceled",

  // Headings over a moment.
  planned: "Planned",
  expected: "Expected",
  arrives: "Arrives",
  arrived: "Arrived",
  leaves: "Leaves",
  left: "Left",
  now: "Now",
  /** The planned time, small, under the new one. */
  plan: (time: string) => `Plan ${time}`,
};

/** What a container is for. */
export const containerKindWords = {
  dry: "Dry",
  highCube: "High Cube",
  reefer: "Reefer",
  openTop: "Open Top",
  flatRack: "Flat Rack",
  tank: "Tank",
  other: "Other",
};

/** One bay of a vessel, seen from the stern. */
export const bayPlanWords = {
  slot: "Slot",
  port: "Port",
  weight: "Weight",
  type: "Type",
  move: "Move",
  size: "Size",
  noPort: "No port",
  colorBy: "Color By",
  tonnes: "Tonnes",
  types: "Types",
  moves: "Moves",

  // What happens to a container in this port, and the letter for it in a slot.
  discharge: "Discharge",
  load: "Load",
  restow: "Restow",
  stay: "Stays",
  dischargeLetter: "D",
  loadLetter: "L",
  restowLetter: "R",

  marks: "Marks",
  reefer: "Reefer",
  dangerous: "Dangerous Goods",
  dangerousClass: (number: string) => `Class ${number}`,
  oversize: "Oversize",

  // One slot.
  place: (bay: string, row: string, tier: string) => `Bay ${bay}, Row ${row}, Tier ${tier}`,
  containerAt: (container: string, slot: string) => `${container} at ${slot}`,
  open: "Open",
  stack: (weight: string) => `Stack: ${weight}`,
  stackOf: (weight: string, limit: string) => `Stack: ${weight} of ${limit}`,

  // The stacks over the weight limit, beside the drawing.
  needsLook: "Needs a Look",
  stackOnDeck: (row: string) => `Stack ${row}, Deck`,
  stackInHold: (row: string) => `Stack ${row}, Hold`,
  pressToSee: "Press one to see the stack in the plan.",

  // The sentences over the drawing.
  full: (share: string, count: number, written: string) =>
    `${share} full, with ${written} ${container(count)}.`,
  largestGroup: (port: string, count: string) => `${port} is the largest group with ${count}.`,
  deckRowTooHeavy: (row: string) => `Row ${row} on deck is over the weight limit.`,
  holdRowTooHeavy: (row: string) => `Row ${row} in the hold is over the weight limit.`,
  stacksTooHeavy: (stacks: number) => `${stacks} stacks are over the weight limit.`,
};

/** What the plans of berths and cranes share. The rest is in the words of `schedule`. */
export const quayPlanWords = {
  view: (days: number) => `${days} ${Day(days)}`,
  cranes: (cranes: number) => `${cranes} ${cranes === 1 ? "crane" : "cranes"}`,
  moves: (moves: number, written: string) => `${written} ${moves === 1 ? "move" : "moves"}`,
  later: (time: string) => `${time} later than planned`,
  earlier: (time: string) => `${time} earlier than planned`,
  // Read out while the keyboard moves something.
  pickedUp:
    "Picked up. Use the arrow keys to move it, Shift and the arrow keys to change when it ends, Space to put it down, Escape to leave it where it was.",
  /** The same, for work that has started and can only end at another time. */
  pickedUpToEnd:
    "Picked up. Use the left and right arrow keys to change when it ends, Space to put it down, Escape to leave it as it was.",
};

/** The quay in meters and time. */
export const berthPlanWords = {
  quay: "Quay",
  tide: "Tide",
  depth: (depth: string) => `${depth} m deep`,
  freeCranes: "Free Cranes",
  noVessels: "No Vessels",
  noVesselsText: "Nobody is planned at the quay on these days.",
  help: "Press Enter for details, or Space to pick her up and move her with the arrow keys.",
  // Read out.
  expected: "expected",
  alongside: "alongside",
  left: "left",
  closed: (from: string, to: string, when: string) => `closed from ${from} to ${to}, ${when}`,
  isNowAt: (vessel: string, place: string) => `${vessel} is now at ${place}.`,

  /** Along the quay: "340 m to 539 m". */
  meters: (from: string, to: string) => `${from} m to ${to} m`,
  atBerth: (berth: string, meters: string) => `${berth}, ${meters}`,

  // The details of a vessel.
  size: (length: number, draft?: number, draftOut?: number) =>
    `${length} m long${draft ? `, ${draft} m deep` : ""}${draftOut ? `, ${draftOut} m when she leaves` : ""}`,
  portSide: "Port side at the quay",
  starboardSide: "Starboard side at the quay",
  isLocked: "Locked, so she can't be moved.",
  berth: "Berth",
  startsAt: "Starts at (m)",
  comesAlongside: "Alongside",

  // What is wrong with a place.
  overlaps: (vessel: string) => `Overlaps ${vessel}`,
  tooClose: (meters: string, vessel: string) => `Only ${meters} m from ${vessel}`,
  closedFor: (reason: string) => `Closed for ${reason}`,
  tooShallow: (berth: string, meters: string) => `${berth} is ${meters} m too shallow`,
  // `enough` is when there is water enough. It is missing when that is not known.
  tooLowToArrive: (time: string, enough?: string) =>
    `Too little water to arrive at ${time}${enough ? `, enough from ${enough}` : ""}`,
  tooLowToLeave: (time: string, enough?: string) =>
    `Too little water to leave at ${time}${enough ? `, enough from ${enough}` : ""}`,
  inThePast: "She would arrive in the past",
  leavesTooEarly: "She leaves before she arrives",
};

/** Which crane works on which bay. */
export const cranePlanWords = {
  crane: "Crane",
  cranes: "Cranes",
  bay: "Bay",
  moves: "Moves",
  until: (time: string) => `until ${time}`,
  finishesLate: (crane: string, time: string) => `${crane} finishes ${time} after she should leave`,
  finishesLast: (crane: string, time: string) => `${crane} finishes last, at ${time}`,
  shouldLeave: (time: string) => `Should Leave ${time}`,
  noWork: "No Work Planned",
  noWorkText: "No crane has a bay on this vessel yet.",
  /** Read out. */
  craneOnBay: (crane: string, bay: string) => `${crane} on Bay ${bay}`,
  isNow: (place: string) => `Now ${place}.`,
  movesDone: (done: string, moves: string) => `${done} of ${moves} moves done`,
  movesOf: (done: string, moves: string) => `${done} of ${moves} moves`,

  // What is wrong with a place.
  isOnBay: (crane: string, bay: string) => `${crane} is on Bay ${bay} then`,
  wouldCross: (crane: string) => `Would cross ${crane}`,
  tooClose: (crane: string) => `Too close to ${crane}`,
  isAway: (crane: string, reason: string) => `${crane} is away for ${reason}`,
  endBeforeStart: "The end is before the start",
};

/** How fast every crane works. */
export const craneProductivityWords = {
  name: "Crane Productivity",
  crane: "Crane",
  rate: "Moves an Hour",
  done: "Moves Done",
  total: "All Moves",
  finishes: "Finishes",
  finished: "Finished",
  rateAndPlan: (rate: string, plan: string) => `${rate}, plan ${plan}`,
  /** Over the bars. */
  plannedRate: (plan: string) => `Moves an Hour, plan ${plan}`,
  stopped: (reason: string) => `Stopped: ${reason}`,
  decides: "Decides when the vessel is ready",
  /** Beside the bar of the crane that finishes last. */
  last: (time: string) => `${time}, last`,
  // The sentences over the drawing.
  readyAsPlanned: (time: string) => `The vessel is ready at ${time}, as planned.`,
  readyLater: (time: string, by: string) =>
    `The vessel is ready at ${time}, ${by} later than planned.`,
  readyEarlier: (time: string, by: string) =>
    `The vessel is ready at ${time}, ${by} earlier than planned.`,
  finishesLast: (crane: string) => `${crane} finishes last.`,
  average: (rate: string) => `The average is ${rate} moves an hour for each crane.`,
};

/** The yearly carbon rating of a vessel. */
export const carbonRatingWords = {
  name: "Carbon Rating",
  year: "Year",
  grams: "Grams of CO₂ a Tonne-Mile",
  rating: "Rating",
  attained: "Attained",
  limitFor: (rating: string) => `Limit for ${rating}`,
  upTo: (rating: string) => `${rating} up to`,
  soFar: (year: string) => `${year}, so far`,
  ifNothingChanges: (year: string) => `${year}, if nothing changes`,
  unit: "Grams of CO₂ a tonne-mile",
  gramsShort: (grams: string) => `${grams} g`,
  /** `year` is "2026", or one of the two above. */
  unitIn: (year: string) => `CO₂ a tonne-mile in ${year}`,
  toSpare: (next: string) => `to spare before ${next} this year`,
  tooMuch: (goal: string) => `too much CO₂ for ${goal} this year`,
  yearsNote: "The limits tighten each year. Open dots show the same sailing in later years.",
  // The sentences over the drawing.
  rated: (rating: string, year: string) => `Rated ${rating} so far in ${year}.`,
  spare: (weight: string, next: string) => `${weight} of CO₂ to spare before ${next} at this pace.`,
  over: (weight: string, goal: string) => `${weight} of CO₂ too much for ${goal} at this pace.`,
  slips: (rating: string, year: string) => `The same sailing would be ${rating} in ${year}.`,
};

/** Where the containers are on a round trip. */
export const containerJourneyWords = {
  name: "Container Journey",
  step: "Step",
  days: "Days",
  plannedDays: "Planned Days",
  dayCount: (days: number, written: string) => `${written} ${day(days)}`,
  firstDay: "Day 0",
  longer: (days: number, written: string) => `${written} ${day(days)} longer than planned`,
  shareOfAll: (share: string) => `${share} of all containers`,
  overThePlan: "Days over the plan",
  // The sentences over the drawing.
  roundTrip: (days: string, count: number, written: string) =>
    `One round trip takes ${days} days, with ${written} ${container(count)} on the way.`,
  takesLonger: (step: string, days: number, written: string) =>
    `${step} takes ${written} ${day(days)} longer than planned.`,
};

/** One container on its way, step by step. */
export const containerTrackingWords = {
  /** The steps, for screen readers. */
  steps: (container: string) => `${container}, Steps`,
  // What the time of a step is.
  actual: "Actual",
  expected: "Expected",
  planned: "Planned",
  noTime: "No Time Yet",
  localTimes: "Times are local to each place.",
};

/** The last moments for documents and containers. */
export const cutOffTimesWords = {
  documents: "Documents",
  customs: "Customs",
  weights: "Weights",
  dangerous: "Dangerous Goods",
  reefers: "Reefers",
  containers: "Containers",
  // How each of them is done.
  sent: "Sent",
  cleared: "Cleared",
  approved: "Approved",
  delivered: "Delivered",
  done: "Done",
  missed: "Missed",
  closed: "Closed",

  today: "Today",
  tomorrow: "Tomorrow",
  yesterday: "Yesterday",
  // The same in the middle of a sentence.
  onToday: "today",
  onTomorrow: "tomorrow",
  onYesterday: "yesterday",

  sailing: "Sailing",
  leaves: (when: string) => `Leaves ${when}`,
  left: (when: string) => `Left ${when}`,
  planned: (when: string) => `Planned ${when}`,
  movedFrom: (when: string) => `Moved, was ${when}`,
  /** Read out: "3 h left". */
  timeLeft: (time: string) => `${time} left`,
  onYourClock: (time: string) => `${time} on Your Clock`,
  next: (cutOff: string, vessel: string, time: string) =>
    `Next is ${cutOff} for ${vessel}, in ${time}`,
  none: "None",
  noCutOffs: "No Cut-Offs",
  noCutOffsText: "No sailings are waiting for documents or containers.",
};

/** Where empty containers are missing. */
export const equipmentBalanceWords = {
  name: "Equipment Balance",
  depot: "Depot",
  short: "Short",
  toSpare: "To Spare",
  allDepots: "All Depots",
  // The sentences over the drawing.
  isShort: (depot: string, count: string, type: string) =>
    `${depot} is ${count} short on ${type} containers.`,
  hasToSpare: (depot: string, count: string) => `${depot} has ${count} to spare.`,
  noneToSpare: "No depot has any to spare.",
  enough: "Every depot has enough of every type.",
};

/** The free days of a container, and what comes after them. `charge` is "Demurrage". */
export const freeTimeClockWords = {
  name: "Free Time",
  charge: "Demurrage",
  daysLeft: (days: number) => `${days} ${Day(days)} Left`,
  daysToSpare: (days: number) => `${days} ${Day(days)} to Spare`,
  lastFreeDay: "Last Free Day",
  onLastFreeDay: "On the Last Free Day",
  freeUntil: (date: string) => `Free Until ${date}`,
  chargeOf: (amount: string, charge: string) => `${amount} ${charge}`,
  chargeInAll: (charge: string) => `${charge} in All`,
  chargeSoFar: (charge: string, rate: string) => `${charge} So Far, ${rate} More Each Day`,

  day: "Day",
  thatDay: "That Day",
  inAll: "In All",
  cost: "Cost",
  free: "Free",
  notCounted: "Free, not counted",
  numbered: (date: string, day: number) => `${date}, day ${day}`,
  days: (days: number) => `${days} ${day(days)}`,
  daysFree: (days: number) => `${days} ${day(days)} free`,
  aDay: (rate: string) => `${rate} a day`,
  today: "Today",
  stopped: "Stopped",

  // The sentences over the drawing.
  stoppedOn: (date: string) => `Stopped on ${date}.`,
  costs: (charge: string, amount: string) => `The ${charge.toLowerCase()} is ${amount}.`,
  nothingToPay: (charge: string) => `There is no ${charge.toLowerCase()} to pay.`,
  lastFreeDayIs: (date: string) => `The last free day is ${date}.`,
  soFar: (charge: string, amount: string, rate: string) =>
    `${charge} is ${amount} so far, and ${rate} more each day.`,
  startsCosting: (date: string, rate: string) => `From ${date} it costs ${rate} a day.`,
  goesUp: (date: string, rate: string) => `From ${date} it goes up to ${rate} a day.`,
};

/** How full a vessel is between two ports. */
export const legUtilizationWords = {
  name: "Leg Utilization",
  leg: "Leg",
  fromTo: (from: string, to: string) => `${from} to ${to}`,
  slots: "Slots",
  weight: "Weight",
  plugs: "Reefer Plugs",
  slotsUnit: "TEU",
  weightUnit: "t",
  plugsUnit: "plugs",
  used: (share: string, used: string, room: string, unit: string) =>
    `${share}, ${used} of ${room} ${unit}`,
  /** Under the bar: "Weight 72%". */
  part: (name: string, share: string) => `${name} ${share}`,
  // What the bar stands for, beside it.
  nearlyFull: (name: string) => `${name}, Nearly Full`,
  isFull: (name: string) => `${name}, Full`,
  over: (name: string, share: string) => `${name}, ${share} Over`,
  slotsRunOut: "Slots run out first",
  weightRunsOut: "Weight runs out first",
  plugsRunOut: "Reefer Plugs run out first",
  // The sentence over the drawing. `slots` is how full the slots are, when they are known.
  fullestBySlots: (leg: string, share: string) =>
    `${leg} is the fullest leg: slots are at ${share}.`,
  fullestByWeight: (leg: string, share: string, slots?: string) =>
    `${leg} is the fullest leg: weight is at ${share}${slots ? `, though slots are only at ${slots}` : ""}.`,
  fullestByPlugs: (leg: string, share: string, slots?: string) =>
    `${leg} is the fullest leg: reefer plugs are at ${share}${slots ? `, though slots are only at ${slots}` : ""}.`,
};

/** The ports of a voyage in order. */
export const portRotationWords = {
  name: "Port Rotation",
  port: "Port",
  plannedArrival: "Planned Arrival",
  arrival: "Arrival",
  departure: "Departure",
  againstThePlan: "Against the Plan",
  // What the bars and lines on the clock are.
  planBar: "Plan",
  realBar: "Happened or Expected",
  wayLine: "At Sea",
  localTimes: "Times are local to each port.",
  // The sentences over the drawing. `late` is one of the three below.
  inPort: (port: string, late: string) => `In ${port} now, arrived ${late}.`,
  next: (port: string, late: string, time: string) => `Next is ${port}, ${late}, in ${time}.`,
  areSkipped: (ports: string, count: number) => `${ports} ${count === 1 ? "is" : "are"} skipped.`,
  onTime: "on time",
  late: (time: string) => `${time} late`,
  early: (time: string) => `${time} early`,
};

/** Many cooled containers on one screen. */
export const reeferMonitorWords = {
  name: "Reefers",
  container: "Container",
  set: "Set",
  actual: "Actual",
  state: "State",
  states: "States",
  where: "Where",
  setTo: (degrees: string) => `Set ${degrees}`,
  alarm: "Alarm",
  off: "No Power",
  silent: "No Signal",
  drifting: "Drifting",
  ok: "In Range",
  needsLook: "Needs a Look",
  // How far it is off, in the degrees of the reader.
  tooWarm: (degrees: string) => `${degrees}° Too Warm`,
  tooCold: (degrees: string) => `${degrees}° Too Cold`,
  lasts: (time: string) => `for ${time}`,
  // The sentences over the drawing.
  needHelp: (count: number, all: number, written: string) =>
    `${count} of ${written} ${reefer(all)} ${count === 1 ? "needs" : "need"} a look.`,
  hasNoPower: (container: string) => `${container} has no power.`,
  reports: (container: string, alarm: string) => `${container} reports: ${alarm.toLowerCase()}.`,
  isAt: (container: string, actual: string, set: string) =>
    `${container} is at ${actual}, set to ${set}.`,
  allInRange: (all: number, written: string) => `All ${written} ${reefer(all)} are in range.`,
};

/** The ways to get a late vessel back on time. */
export const scheduleRecoveryWords = {
  choose: "Use This Option",
  options: "Options",
  optionsFor: (voyage: string) => `${voyage}, Options`,
  recommended: "Recommended",
  /** Beside the best value in a row. */
  best: "Best",
  howLate: "How Late at Each Port",
  datesFor: (voyage: string) => `${voyage}, Dates`,
  showDates: "Show All Dates",
  hideDates: "Hide Dates",
  backOnTime: "Back on Time",
  from: (port: string) => `From ${port}`,
  notOnThisVoyage: "Not on This Voyage",
  fuel: "Fuel",
  cost: "Cost",
  bookings: "Bookings Affected",
  noChange: "No Change",
  none: "None",
  notKnown: "Not Known",
  // What the chosen one does. `leftOut` names the ports she doesn't call at.
  isBack: (port: string, leftOut?: string) =>
    `She is back on time from ${port}${leftOut ? `, with ${leftOut} left out` : ""}`,
  staysLate: (leftOut?: string) =>
    `She stays late on this voyage${leftOut ? `, with ${leftOut} left out` : ""}`,
  notChanged: "Nothing was changed",
  // Read out.
  isUsed: (option: string, voyage: string) => `${option} is used for ${voyage}.`,
  notChangedBecause: (reason: string) => `Nothing was changed. ${reason}`,
};

/** How much fuel a speed burns. Speeds are in knots. */
export const speedFuelCurveWords = {
  name: "Fuel by Speed",
  speed: "Speed",
  speedAxis: "Speed, knots",
  fuel: "Fuel, Tonnes a Day",
  tonnesADay: "Tonnes a Day",
  tonnesToGo: "Tonnes to Go",
  saves: "Saves",
  costsMore: "Costs More",
  knots: (speed: number) => `${speed} knots`,
  /** Beside the curve, where there is little room. */
  knotsShort: (speed: number) => `${speed} kn`,
  thisVoyage: (speed: number) => `This voyage, ${speed} knots`,
  later: (time: string) => `${time} later`,
  earlier: (time: string) => `${time} earlier`,
  toSail: (time: string) => `${time} to sail`,
  // The sentences over the drawing.
  burns: (speed: number, tonnes: string) => `${speed} knots burns ${tonnes} tonnes a day.`,
  less: (speed: number, share: string) => `At ${speed} knots it would be ${share} less.`,
};

/** The fleet on a map. */
export const vesselMapWords = {
  vessels: "Vessels",
  waitingOff: (port: string) => `Waiting off ${port}`,
  waiting: "Waiting off Port",
  inPort: (port: string) => `In ${port}`,
  alongside: "In Port",
  to: (port: string) => `To ${port}`,
  atSea: "At Sea",
  // Read out.
  wayAhead: (vessel: string) => `The way ahead of ${vessel}`,
  waySailed: (vessel: string) => `The way ${vessel} came`,
  nextPort: "Next Port",
  port: "Port",
  stillToSail: "Still to Sail",
  nauticalMiles: (miles: number, written: string) =>
    `${written} nautical ${miles === 1 ? "mile" : "miles"}`,
  speed: "Speed",
  knots: (speed: string) => `${speed} kn`,
  /** With where she is heading: "18 kn, WNW". */
  knotsTo: (speed: string, direction: string) => `${speed} kn, ${direction}`,
  /** The sixteen directions, from north and clockwise, with a space between them. */
  compass: "N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW",
};

/** The whole vessel from the side. `unit` is "TEU". */
export const vesselProfileWords = {
  name: "Vessel Profile",
  bay: "Bay",
  unit: "TEU",
  onDeck: "On Deck",
  inHold: "In Hold",
  onDeckIn: (unit: string) => `On Deck, ${unit}`,
  inHoldIn: (unit: string) => `In Hold, ${unit}`,
  full: "Full",
  used: (used: string, room: string, unit: string) => `${used} of ${room} ${unit}`,
  roomLeft: (share: string, left: string) => `${share} full, room for ${left}`,
  roomLeftAndOpen: (share: string, left: string) =>
    `${share} full, room for ${left}. Press to open`,
  bow: "Bow",
  stern: "Stern",
  bowDraft: (draft: string) => `Bow, ${draft}`,
  sternDraft: (draft: string) => `Stern, ${draft}`,
  draftLimit: (draft: string) => `Draft limit ${draft}`,
  // The sentences over the drawing.
  isFull: (share: string, used: string, room: string, unit: string) =>
    `${share} full, with ${used} of ${room} ${unit}.`,
  mostRoom: (bay: string, share: string) => `Bay ${bay} has the most room, at ${share}.`,
};

/** The vessels of a service and their calls. */
export const vesselScheduleWords = {
  view: "View",
  time: "Time",
  vessel: "Vessel",
  localTimes: "Local time of each port",
  noSailings: "No Sailings",
  noSailingsText: "Nobody sails this service in these weeks.",
  showAll: (ports: number) => `Show All ${ports} Ports`,
  showLess: "Show Less",
  // Beside the name.
  onTime: (vessels: number) => `${vessels} on time`,
  late: (vessels: number) => `${vessels} late`,
  canceled: (vessels: number) => `${vessels} canceled`,

  // On a call.
  extraCall: "Extra Call",
  extraCallAt: (port: string) => `${port}, Extra Call`,
  joinsHere: "Joins Here",
  leavesHere: "Leaves Here",

  // The details of a call.
  vesselIn: (vessel: string, port: string) => `${vessel} in ${port}`,
  actual: "Actual",
  asPlanned: "As planned",
  portTime: (zone: string) => `Port time, ${zone}`,
  joins: "She joins the service here.",
  leaves: "She leaves the service here.",
  extra: "An extra call, outside the service.",

  // Read out, with commas between them.
  saidCanceled: (planned: string) => `Canceled, was planned ${planned}`,
  saidSkipped: (planned: string) => `Skipped, was planned ${planned}`,
  saidArrived: (time: string) => `arrived ${time}`,
  saidExpected: (time: string) => `expected ${time}`,
  saidPlanned: (time: string, late: string) => `planned ${time}, ${late}`,
  saidJoins: "joins the service here",
  saidLeaves: "leaves the service here",
  saidExtra: "extra call",
};

/** One yard block from above. */
export const yardBlockWords = {
  name: "Yard Block",
  bay: "Bay",
  row: (row: number) => `Row ${row}`,
  place: (bay: string, row: number) => `Bay ${bay}, Row ${row}`,
  fromTheSide: (bay: string) => `Bay ${bay}, from the Side`,
  stacked: "Stacked",
  empty: "Empty",
  containersHigh: "Containers high",
  // The sentences over the drawing.
  full: (share: string, count: number, written: string) =>
    `${share} full, with ${written} ${container(count)}.`,
  fullStacks: (stacks: number, written: string, tiers: number) =>
    `${written} ${stacks === 1 ? "stack is" : "stacks are"} at the full height of ${tiers}.`,
};

/** The terminal from above. */
export const yardMapWords = {
  name: "Yard Map",
  block: "Block",
  blockNamed: (block: string) => `Block ${block}`,
  dry: "Dry",
  reefer: "Reefer",
  dangerous: "Dangerous Goods",
  empty: "Empties",
  roomFor: "Room For",
  full: "Full",
  over: (share: string) => `Over ${share}`,
  tooFull: "Too full to work quickly",
  lookInside: "Press to look inside",
  close: "Close",
  // The sentences over the drawing.
  isFull: (share: string, containers: string) =>
    `The yard is ${share} full, with ${containers} containers.`,
  blocksOver: (blocks: string, count: number, limit: string) =>
    `${count === 1 ? "Block" : "Blocks"} ${blocks} ${count === 1 ? "is" : "are"} over ${limit}.`,
  /** When there are too many to name. */
  manyOver: (count: number, limit: string) => `${count} blocks are over ${limit}.`,
};

/** What is sold and what is free on the next sailings. */
export const spaceBySailingWords = {
  name: "Space by Sailing",
  sailing: "Sailing",
  sold: "Sold",
  room: "Room",
  leaves: (date: string) => `Leaves ${date}`,
  free: (amount: string) => `${amount} Free`,
  soldOut: "Sold Out",
  over: (amount: string) => `${amount} Over`,
  // The sentences over the drawing. `share` is "Spot", `sailing` is "Vera Horizon, 612W".
  isOver: (share: string, sailing: string, amount: string) =>
    `${share} on ${sailing} is ${amount} TEU over its share.`,
  manyOver: (_count: number, written: string) => `${written} shares are over.`,
  isSoldOut: (share: string, sailing: string) => `${share} on ${sailing} is sold out.`,
  manySoldOut: (_count: number, written: string) => `${written} shares are sold out.`,
  mostRoom: (share: string, sailing: string, amount: string) =>
    `The most room is ${share} on ${sailing}, with ${amount} TEU free.`,
};

/** Every word in the shipping parts, in English, by part: the starting point for a translation. */
export const englishShippingWords = {
  shipping: shippingWords,
  containerKinds: containerKindWords,
  bayPlan: bayPlanWords,
  quayPlans: quayPlanWords,
  berthPlan: berthPlanWords,
  cranePlan: cranePlanWords,
  craneProductivity: craneProductivityWords,
  carbonRating: carbonRatingWords,
  containerJourney: containerJourneyWords,
  containerTracking: containerTrackingWords,
  cutOffTimes: cutOffTimesWords,
  equipmentBalance: equipmentBalanceWords,
  freeTimeClock: freeTimeClockWords,
  legUtilization: legUtilizationWords,
  portRotation: portRotationWords,
  reeferMonitor: reeferMonitorWords,
  scheduleRecovery: scheduleRecoveryWords,
  spaceBySailing: spaceBySailingWords,
  speedFuelCurve: speedFuelCurveWords,
  vesselMap: vesselMapWords,
  vesselProfile: vesselProfileWords,
  vesselSchedule: vesselScheduleWords,
  yardBlock: yardBlockWords,
  yardMap: yardMapWords,
};

type PartWords = typeof englishShippingWords;
declare module "@vera-ui/react/words" {
  interface VeraWords extends PartWords {}
}
