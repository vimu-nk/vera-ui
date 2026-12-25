import { type RefObject, useEffect } from "react";

/** Takes the sheets out of the app and onto the paper, with nothing else of the page. */
function putOnPaper(pages: HTMLElement, title: string, width: number, height: number): () => void {
  const paper = document.createElement("div");
  paper.dataset.veraPrint = "";
  paper.dataset.theme = "light";
  for (const page of pages.querySelectorAll("[data-print-page]"))
    paper.append(page.cloneNode(true));
  document.body.append(paper);
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    @media print {
      @page { size: ${width}mm ${height}mm; margin: 0; }
      html, body { height: auto !important; margin: 0 !important; padding: 0 !important; overflow: visible !important; background: none !important; }
      body > :not([data-vera-print]) { display: none !important; }
      [data-vera-print] > * { break-after: page; border: 0 !important; box-shadow: none !important; }
      [data-vera-print] > :last-child { break-after: auto; }
      [data-vera-print] * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    }
    @media not print { [data-vera-print] { display: none !important; } }
  `);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  const before = document.title;
  document.title = title;
  return () => {
    paper.remove();
    document.title = before;
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((each) => each !== sheet);
  };
}

/**
 * Prints only what is inside `pages`: every element with `data-print-page` becomes one sheet of
 * paper of that size, in millimeters. Works with Print in the browser as well as Ctrl P.
 */
export function usePaper(
  pages: RefObject<HTMLElement | null>,
  title: string,
  width: number,
  height: number,
): void {
  useEffect(() => {
    let clear: (() => void) | null = null;
    const before = () => {
      if (pages.current && !clear && !document.querySelector("[data-vera-print]"))
        clear = putOnPaper(pages.current, title, width, height);
    };
    const after = () => {
      clear?.();
      clear = null;
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
      after();
    };
  }, [pages, title, width, height]);
}
