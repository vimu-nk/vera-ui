/** The words the engine writes on a chart, from left to right. */
export const writtenOn = (chart: HTMLElement): string[] =>
  [...chart.querySelectorAll("svg text")]
    .map((el) => ({ text: el.textContent ?? "", left: el.getBoundingClientRect().left }))
    .sort((a, b) => a.left - b.left)
    .map((each) => each.text);
