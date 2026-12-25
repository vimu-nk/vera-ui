/** The level and the kind of a list item that Word pastes as an ordinary paragraph. */
interface WordItem {
  level: number;
  ordered: boolean;
}

const styleOf = (element: Element) => element.getAttribute("style") ?? "";

function wordItem(element: Element): WordItem | null {
  const level = /mso-list:\s*l\d+\s+level(\d+)/i.exec(styleOf(element))?.[1];
  if (element.tagName !== "P" || !level) return null;
  // Word writes the bullet or the number as text, and marks it to be ignored.
  const mark = [...element.querySelectorAll("span")].find((span) =>
    /mso-list:\s*ignore/i.test(styleOf(span)),
  );
  const sign = mark?.textContent?.trim() ?? "";
  mark?.remove();
  return { level: Number(level), ordered: /^\(?([0-9]+|[a-z]{1,4})[.)]$/i.test(sign) };
}

/** Turns runs of such paragraphs into real lists, one inside the other. */
function wordLists(root: Document) {
  for (const first of [...root.querySelectorAll("p")]) {
    if (!first.isConnected) continue;
    const open: { list: Element; level: number }[] = [];
    let at: Element | null = first;
    while (at) {
      const next: Element | null = at.nextElementSibling;
      const item = wordItem(at);
      if (!item) break;
      while (open.length > 0 && (open.at(-1)?.level ?? 0) > item.level) open.pop();
      let current = open.at(-1);
      if (!current || current.level < item.level) {
        const list = root.createElement(item.ordered ? "ol" : "ul");
        if (current) (current.list.lastElementChild ?? current.list).append(list);
        else at.before(list);
        current = { list, level: item.level };
        open.push(current);
      }
      const entry = root.createElement("li");
      const line = root.createElement("p");
      line.append(...at.childNodes);
      entry.append(line);
      current.list.append(entry);
      at.remove();
      at = next;
    }
  }
}

const rename = (element: Element, tag: string) => {
  const made = element.ownerDocument.createElement(tag);
  made.append(...element.childNodes);
  element.replaceWith(made);
};

/**
 * Tidies what comes from Word, Google Docs and web pages. The editor drops colors and fonts by
 * itself. This keeps the structure that would get lost: Word's lists, titles and empty lines.
 */
export function cleanPaste(html: string): string {
  if (typeof DOMParser === "undefined") return html;
  const page = new DOMParser().parseFromString(html, "text/html");
  for (const element of page.querySelectorAll("style, script, meta, link, title, xml"))
    element.remove();
  // Google Docs wraps everything in a bold that is not bold.
  for (const wrapper of page.querySelectorAll("b[id^='docs-internal-guid']"))
    wrapper.replaceWith(...wrapper.childNodes);
  wordLists(page);
  for (const element of [...page.body.querySelectorAll("*")]) {
    // Word's own tags, such as <o:p>.
    if (element.tagName.includes(":")) element.replaceWith(...element.childNodes);
  }
  for (const title of page.querySelectorAll("p.MsoTitle, h1")) rename(title, "h2");
  for (const small of page.querySelectorAll("h5, h6")) rename(small, "h4");
  for (const picture of page.querySelectorAll("img")) {
    // A picture on somebody's own disk cannot be shown to anybody else.
    if (!/^(https?:|data:image\/)/i.test(picture.getAttribute("src") ?? "")) picture.remove();
  }
  if (/mso-|class="?Mso/i.test(html)) {
    for (const line of page.querySelectorAll("p")) {
      if (!line.textContent?.replace(/\u00a0/g, " ").trim() && !line.querySelector("img"))
        line.remove();
    }
  }
  return page.body.innerHTML;
}
