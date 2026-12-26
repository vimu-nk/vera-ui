const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const MONTH_AND_DAY =
  /^(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}(,|$)/;
/** "in December" and "in 2026", but "on December 5" and "on 5 December". */
const when = (place: string) =>
  `${MONTH_AND_DAY.test(place) || /^\d{1,2}(\D|$)/.test(place) ? "on" : "in"} ${place}`;

/** What all charts share. */
export const chartWords = {
  // Names of columns, when the app gives none.
  name: "Name",
  year: "Year",
  month: "Month",
  day: "Day",
  time: "Time",
  amount: "Amount",
  value: "Value",
  share: "Share",
  total: "Total",

  chart: "Chart",
  series: "Series",
  /** Names the list of colors over a chart. */
  seriesOf: (chart: string) => `${chart}, Series`,
  noData: "No data",
  /** Names the table behind a chart that has no name. */
  chartData: "Chart Data",
  asTable: (chart: string) => `${chart}, as a Table`,

  // Numbers that are not final.
  "so-far": "So Far",
  forecast: "Forecast",
  /** Small, after the number at the end of a line. */
  notOver: "so far",

  range: (from: string, to: string) => `${from} to ${to}`,
  timeOnDay: (time: string, day: string) => `${time} on ${day}`,
  totalIs: (amount: string) => `Total ${amount}`,
  /** Over a chart made of chips. `measure` is "millions of dollars". */
  oneChip: (amount: string, measure?: string) =>
    measure ? `${measure}, one chip is ${amount}` : `One chip is ${amount}`,

  // How a number changed. These go into the sentences below as `change`.
  up: (size: string) => `up ${size}`,
  down: (size: string) => `down ${size}`,
  level: "level",
  /** Between two percentages: from 71% to 83% is 12 points. */
  points: (points: number, written: string) => `${written} ${points === 1 ? "point" : "points"}`,

  // "Up 3% on November", and "Level with November".
  comparedWith: (change: string, before: string) => `${capital(change)} on ${before}`,
  since: (change: string, start: string) => `${capital(change)} since ${start}`,
  levelWith: (before: string) => `Level with ${before}`,

  // The sentence over a chart. `start` is "Up 14% since January".
  nowHighest: (start: string, value: string) => `${start}, and now at its highest: ${value}.`,
  nowLowest: (start: string, value: string) => `${start}, and now at its lowest: ${value}.`,
  highestWas: (start: string, place: string, value: string) =>
    `${start}, highest ${when(place)} at ${value}.`,
  lowestWas: (start: string, place: string, value: string) =>
    `${start}, lowest ${when(place)} at ${value}.`,
  highest: (name: string, value: string) => `${name} is highest at ${value}.`,
  highestAndMoved: (name: string, value: string, change: string, start: string) =>
    `${name} is highest at ${value}, and moved the most: ${change} since ${start}.`,
  movedMost: (name: string, change: string, start: string) =>
    `${name} moved the most, ${change} since ${start}.`,
  makesUp: (name: string, share: string) => `${name} makes up ${share} of the total.`,
  highestOfTotal: (name: string, value: string, share: string) =>
    `${name} is highest at ${value}, ${share} of the total.`,
  highestInPlace: (name: string, place: string, value: string) =>
    `${name} in ${place} is highest at ${value}.`,

  /** Why the last series can't be hidden. */
  lastSeries: "The last one stays, so the chart is never empty.",
};

/** The box around a chart and its tools. */
export const chartFrameWords = {
  failed: "This chart couldn't load.",
  noMatch: "Nothing Matches These Filters",
  noMatchText: "Try a longer period, or clear the filters.",
  clearFilters: "Clear Filters",
  empty: "No Data Yet",
  emptyText: "The chart fills in as soon as there is something to show.",
  about: (chart: string) => `About ${chart}`,
  fullScreen: "Full Screen",
  showTable: "Show Table",

  // The distance between two points.
  measure: "Measure",
  pickTwo: "Pick two points on the chart to see how far apart they are.",
  pickSecond: (first: string) => `From ${first}. Now pick the second point.`,
  /** `difference` is "+$4m (up 3%)" and `time` is "3 months". */
  difference: (difference: string, from: string, to: string, time: string) =>
    `${difference} from ${from} to ${to}${time ? `, ${time}` : ""}.`,
  years: (years: number) => `${years} ${years === 1 ? "year" : "years"}`,
  months: (months: number) => `${months} ${months === 1 ? "month" : "months"}`,
  days: (days: number) => `${days} ${days === 1 ? "day" : "days"}`,
  hours: (hours: number) => `${hours} ${hours === 1 ? "hour" : "hours"}`,
  startAgain: "Start Again",

  download: "Download",
  picture: "Picture (PNG)",
  numbers: "Numbers (CSV)",
  /** A column in the file that says "So Far" or "Forecast". */
  note: "Note",
  pictureSaved: "Picture downloaded.",
  noPicture: "This browser couldn't make a picture, so the numbers were downloaded instead.",
};

/** The strip that chooses a period, and the list of events under a chart. */
export const chartZoomWords = {
  period: "Period Shown",
  start: "Start of the Period",
  end: "End of the Period",
  all: (period: string) => `All, ${period}`,
  showAll: "Show All",
  zoomIn: "Zoom In",
  zoomOut: "Zoom Out",
  events: "What Happened",
};

export const boxPlotWords = {
  group: "Group",
  lowest: "Lowest",
  quarterBelow: "Quarter Below",
  middle: "Middle",
  quarterAbove: "Quarter Above",
  highest: "Highest",
  oddOnes: "Odd Ones Out",
  values: (count: number, written: string) => `${written} ${count === 1 ? "value" : "values"}`,
  oddValues: (count: number, written: string, values: string) =>
    `${written} ${count === 1 ? "odd one" : "odd ones"} out: ${values}`,
  // The sentence over the chart.
  highestMiddle: (group: string, value: string) =>
    `${group} has the highest middle value, ${value}.`,
  alsoVaries: "It also varies the most.",
  variesMost: (group: string) => `${group} varies the most.`,
};

export const calendarHeatmapWords = {
  markedDay: "Marked day",
  highest: (value: string, day: string) => `The highest is ${value}, on ${day}.`,
  busiest: (weekday: string) => `${weekday}s are highest on average.`,
};

export const combinedChartWords = {
  // The bar against the line. `times` is how often it was on the same side.
  above: (
    bar: string,
    gap: string,
    line: string,
    place: string,
    times: number,
    of: number,
  ): string =>
    `${bar} is ${gap} above ${line} ${when(place)}, and at or above it ${times} of ${of} times.`,
  below: (
    bar: string,
    gap: string,
    line: string,
    place: string,
    times: number,
    of: number,
  ): string =>
    `${bar} is ${gap} below ${line} ${when(place)}, and below it ${times} of ${of} times.`,
  matches: (bar: string, line: string, place: string, times: number, of: number): string =>
    `${bar} matches ${line} ${when(place)}, and at or above it ${times} of ${of} times.`,
};

export const controlChartWords = {
  upperLimit: "Upper Limit",
  average: "Average",
  lowerLimit: "Lower Limit",
  outsideLimits: "Outside the Limits",
  above: (value: string, by: string) => `${value}, ${by} above`,
  below: (value: string, by: string) => `${value}, ${by} below`,
  earlier: (count: number) => `and ${count} earlier`,
  // The sentence over the chart.
  allWithin: (count: number) => `All ${count} values are within the normal limits.`,
  outside: (count: number, written: string) =>
    `${written} ${count === 1 ? "value" : "values"} outside the normal limits.`,
  runAbove: (count: number, start: string) =>
    `${count} in a row above the average, starting ${start}, which points to a real change.`,
  runBelow: (count: number, start: string) =>
    `${count} in a row below the average, starting ${start}, which points to a real change.`,
};

export const divergingBarWords = {
  below: "Below",
  above: "Above",
  sides: "Sides",
  either: (below: string, above: string) => `${below} or ${above}`,
  // The sentences over the chart.
  counts: (over: number, above: string, under: number, below: string) =>
    `${over} ${above.toLowerCase()} and ${under} ${below.toLowerCase()}.`,
  furthest: (item: string, gap: string, side: string) =>
    `${item} is furthest out, ${gap} ${side.toLowerCase()}.`,

  // Answers to a survey.
  question: "Question",
  answers: "Answers",
  spread: (
    answers: readonly string[],
    top: string,
    topShare: string,
    low: string,
    lowShare: string,
  ): string =>
    `${answers.join(" or ")} is highest for ${top}, at ${topShare}, and lowest for ${low}, at ${lowShare}.`,
};

export const donutChartWords = {
  label: "Donut Chart",
  /** The smallest slices together. */
  other: "Other",
};

export const dotPlotWords = {
  gap: (gap: string) => `Gap ${gap}`,
  widestAbove: (item: string, name: string, gap: string, other: string) =>
    `The gap is widest for ${item}: ${name} is ${gap} above ${other}.`,
  widestBelow: (item: string, name: string, gap: string, other: string) =>
    `The gap is widest for ${item}: ${name} is ${gap} below ${other}.`,
};

export const flowDiagramWords = {
  fromAndTo: "From and To",
  link: (from: string, to: string) => `${from} to ${to}`,
  comesIn: "Comes In",
  goesOut: "Goes Out",
  staysHere: (amount: string) => `${amount} stays here`,
  /** Read out when the diagram is wider than its place. */
  scrollable: "Scrollable",
  /** `share` is left out when everything goes the same way. */
  largest: (from: string, to: string, amount: string, share?: string) =>
    `The largest flow is ${from} to ${to}, ${amount}${share ? `, or ${share} of ${from}` : ""}.`,
};

export const heatmapWords = {
  highestAndLowest: (
    high: { row: string; column: string; amount: string },
    low: { row: string; column: string; amount: string },
  ) =>
    `${high.row}, ${high.column} is highest at ${high.amount}. ${low.row}, ${low.column} is lowest at ${low.amount}.`,
};

export const funnelChartWords = {
  stage: "Stage",
  reached: "Reached",
  ofStageBefore: "Of the Stage Before",
  ofFirst: "Of the First",
  ofFirstStage: "Of the First Stage",
  droppedOut: "Dropped Out Here",
  /** Between two stages. */
  goOn: (share: string, lost: string) => `${share} go on, ${lost} drop out`,
  biggestDrop: "Biggest Drop",
  getThrough: (share: string, first: string, last: string) =>
    `${share} get from ${first} to ${last}.`,
  mostLost: (stage: string, share: string) =>
    `Most are lost before ${stage}, where ${share} go on.`,
};

export const histogramWords = {
  value: "value",
  values: "values",
  range: "Range",
  count: "Count",
  ranges: "Ranges",
  below: "Below",
  fromHere: "From Here Up",
  middle: (value: string) => `Middle ${value}`,
  ofAll: (share: string) => `${share} of all`,
  numberOf: (things: string) => `Number of ${things}`,
  // The sentences over the chart. `things` is "240 orders".
  half: (things: string, middle: string) => `Half of the ${things} are under ${middle}.`,
  most: (from: string, to: string) => `Most are from ${from} to ${to}.`,
};

export const paretoChartWords = {
  cause: "cause",
  causes: "causes",
  runningShare: "Running Share",
  soFar: (share: string) => `${share} so far`,
  /** `names` are the few that make up most of it. */
  few: (few: number, all: number, causes: string, share: string, names: readonly string[]) =>
    `${few} of ${all} ${causes} make up ${share}: ${names.slice(0, 3).join(", ")}${names.length > 3 ? " and others" : ""}.`,
};

export const radarChartWords = {
  measure: "Measure",
  outOf: (value: string, most: string) => `${value} of ${most}`,
  best: (name: string, strong: string, high: string, weak: string, low: string): string =>
    `${name} scores highest on average, strongest in ${strong} (${high}) and weakest in ${weak} (${low}).`,
  only: (name: string, strong: string, high: string, weak: string, low: string): string =>
    `${name} is strongest in ${strong} (${high}) and weakest in ${weak} (${low}).`,
};

export const rangeBarWords = {
  now: "Now",
  earliest: "Earliest",
  latest: "Latest",
  lowest: "Lowest",
  highest: "Highest",
  widest: (item: string, from: string, to: string) =>
    `${item} has the widest range, from ${from} to ${to}.`,
  oneOutside: (item: string) => `${item} is outside.`,
  outside: (count: number) => `${count} are outside.`,
};

export const rankingChangeWords = {
  first: (name: string) => `${name} is first.`,
  climbed: (name: string, places: string) => `${name} climbed the most, up ${places}.`,
  fell: (name: string, places: string) => `${name} fell the most, down ${places}.`,
  places: (places: number, written: string) => `${written} ${places === 1 ? "place" : "places"}`,
  up: (places: string) => `Up ${places}`,
  down: (places: string) => `Down ${places}`,
  noChange: "No change",
  notPlaced: "Not placed",
};

export const scatterChartWords = {
  groups: "Groups",
  noLink: (x: string, y: string) => `${x} and ${y} show no clear link.`,
  // How strong the link is, for `link`.
  strong: "A strong link",
  clear: "A clear link",
  weak: "A weak link",
  bothUp: (link: string, x: string, y: string) => `${link}: as ${x} goes up, ${y} goes up too.`,
  oneDown: (link: string, x: string, y: string) => `${link}: as ${x} goes up, ${y} goes down.`,
};

export const smallMultiplesWords = {
  label: "Small Charts",
  target: (value: string) => `Target ${value}`,
};

export const treemapWords = {
  label: "Treemap",
  /** The first step of the path, for everything. */
  all: "All",
  path: (chart: string) => `${chart}, Where You Are`,
  largest: (name: string, value: string, share: string) =>
    `${name} is the largest at ${value}, ${share} of the total.`,
  ofTotal: (share: string) => `${share} of the total`,
  pressToOpen: "Press to open",
  /** Read out before the name of a group. */
  open: "Open",
};

export const waterfallChartWords = {
  step: "Step",
  change: "Change",
  after: "After It",
  adds: "Adds",
  takesAway: "Takes Away",
  // The sentences over the chart.
  fromTo: (from: string, to: string) => `From ${from} to ${to}.`,
  mostAdded: (step: string, amount: string) =>
    `${capital(step)} made the biggest difference, adding ${amount}.`,
  mostTaken: (step: string, amount: string) =>
    `${capital(step)} made the biggest difference, taking away ${amount}.`,
};
