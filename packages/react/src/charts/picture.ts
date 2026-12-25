/** Draws what is on the page into a PNG, in the browser, with nothing sent anywhere. */

const HTML = "http://www.w3.org/1999/xhtml";
const INHERITED =
  /^(color|font|line-height|letter|word|white-space|text-(align|anchor|indent|transform|wrap|rendering)|visibility|direction|list-style|fill|stroke|paint-order|overflow-wrap|hyphens|tab-size|-webkit-(text|font|box-direction))/;

/** The styles a plain element has before any of the page's CSS, for each kind of element. */
function plainStyles() {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0;visibility:hidden";
  document.body.append(frame);
  const seen = new Map<string, Map<string, string>>();
  return {
    of(element: Element) {
      const name = `${element.namespaceURI} ${element.localName}`;
      let styles = seen.get(name);
      if (!styles && frame.contentDocument && frame.contentWindow) {
        const own = frame.contentDocument.createElementNS(element.namespaceURI, element.localName);
        frame.contentDocument.body.append(own);
        const computed = frame.contentWindow.getComputedStyle(own);
        styles = new Map(Array.from(computed, (key) => [key, computed.getPropertyValue(key)]));
        own.remove();
        seen.set(name, styles);
      }
      return styles ?? new Map<string, string>();
    },
    end: () => frame.remove(),
  };
}

const SKIP =
  /^(animation|transition|cursor|will-change|-webkit-(locale|user)|user-select|pointer-events|outline)/;

/** A copy that carries its own styles, without buttons, hidden text and anything marked to stay out. */
function copyOf(source: Element, plain: ReturnType<typeof plainStyles>): Element | null {
  const style = getComputedStyle(source);
  if (
    style.display === "none" ||
    source.hasAttribute("data-not-in-picture") ||
    source.classList.contains("sr-only")
  )
    return null;
  const copy = source.cloneNode(false) as HTMLElement | SVGElement;
  for (const { name } of Array.from(copy.attributes))
    if (/^(class|style|on|aria-|data-|tabindex|role)/.test(name)) copy.removeAttribute(name);
  const usual = plain.of(source);
  const parent = source.parentElement && getComputedStyle(source.parentElement);
  let text = "";
  for (const key of style) {
    if (SKIP.test(key)) continue;
    const value = style.getPropertyValue(key);
    // What it would have anyway stays out, or a chart would be megabytes of text. A border's width
    // counts even at zero, because its style alone would draw three pixels.
    if (
      value === usual.get(key) &&
      !/^border-.*-width$/.test(key) &&
      (!INHERITED.test(key) || value === parent?.getPropertyValue(key))
    )
      continue;
    text += `${key}:${value};`;
  }
  copy.style.cssText = text;
  for (const child of source.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) copy.append(child.cloneNode());
    else if (child instanceof Element) {
      const next = copyOf(child, plain);
      if (next) copy.append(next);
    }
  }
  return copy;
}

const asDataUrl = (blob: Blob) =>
  new Promise<string>((done, fail) => {
    const reader = new FileReader();
    reader.onload = () => done(String(reader.result));
    reader.onerror = () => fail(reader.error);
    reader.readAsDataURL(blob);
  });

const bare = (family: string) => family.replace(/["']/g, "").trim().toLowerCase();

/** The fonts in use, with their files inside, because a picture cannot reach the page's own. */
async function fontRules(families: ReadonlySet<string>): Promise<string> {
  const loaded = new Set(
    Array.from(document.fonts)
      .filter((face) => face.status === "loaded")
      .map((face) => `${bare(face.family)} ${face.style} ${face.unicodeRange.toLowerCase()}`),
  );
  const rules: Promise<string>[] = [];
  const read = (list: CSSRuleList, base: string) => {
    for (const rule of list) {
      if (rule instanceof CSSFontFaceRule) {
        const get = (key: string) => rule.style.getPropertyValue(key);
        const family = bare(get("font-family"));
        const range = (get("unicode-range") || "U+0-10FFFF").toLowerCase();
        if (
          !families.has(family) ||
          !loaded.has(`${family} ${get("font-style") || "normal"} ${range}`)
        )
          continue;
        const url = /url\(["']?([^"')]+)["']?\)/.exec(get("src"))?.[1];
        if (!url) continue;
        rules.push(
          fetch(new URL(url, base))
            .then((answer) => answer.blob())
            .then(asDataUrl)
            .then(
              (data) =>
                `@font-face{font-family:${get("font-family")};font-style:${get("font-style") || "normal"};font-weight:${get("font-weight") || "400"};unicode-range:${range};src:url(${data})}`,
            )
            // A font that cannot be read is replaced by the system's.
            .catch(() => ""),
        );
      } else if ("cssRules" in rule) read(rule.cssRules as CSSRuleList, base);
    }
  };
  for (const sheet of document.styleSheets) {
    try {
      read(sheet.cssRules, sheet.href ?? document.baseURI);
    } catch {
      // A stylesheet from another site keeps its rules to itself.
    }
  }
  return (await Promise.all(rules)).join("");
}

/** The first color behind an element that is not see-through. */
function behind(element: Element): string {
  for (let at: Element | null = element; at; at = at.parentElement) {
    const color = getComputedStyle(at).backgroundColor;
    if (!/^(transparent|rgba\(0, 0, 0, 0\))$/.test(color)) return color;
  }
  return "white";
}

export interface PictureWords {
  title: string;
  /** Along the bottom: where it is from and when. */
  footer: string;
}

/** The chart with its title over it and its date under it, twice as sharp as the screen needs. */
export async function pictureOf(source: HTMLElement, words: PictureWords): Promise<Blob> {
  const PAD = 24;
  const plain = plainStyles();
  let copy: Element | null;
  try {
    copy = copyOf(source, plain);
  } finally {
    plain.end();
  }
  if (!copy) throw new Error("Vera UI: the chart is not on the page.");
  const own = getComputedStyle(source);
  const ink = getComputedStyle(source.firstElementChild ?? source).color;
  const width = Math.ceil(source.offsetWidth) + PAD * 2;
  const line = (text: string, style: string) => {
    const element = document.createElementNS(HTML, "div") as HTMLElement;
    element.textContent = text;
    element.style.cssText = `font-family:${own.fontFamily};color:${ink};${style}`;
    return element;
  };
  const page = document.createElementNS(HTML, "div") as HTMLElement;
  page.style.cssText = `box-sizing:border-box;width:${width}px;padding:${PAD}px;background:${behind(source)};color-scheme:${own.colorScheme}`;
  page.append(
    line(words.title, "font-size:18px;line-height:24px;font-weight:600;margin-bottom:8px"),
    copy,
    line(words.footer, "font-size:12px;line-height:16px;margin-top:16px;opacity:0.75"),
  );
  // Laid out once off screen, because a long title takes more lines than one.
  const stage = document.createElement("div");
  stage.style.cssText = "position:fixed;left:-99999px;top:0;visibility:hidden";
  stage.append(page.cloneNode(true));
  document.body.append(stage);
  const height = Math.ceil((stage.firstElementChild as HTMLElement).offsetHeight);
  stage.remove();

  const families = new Set(
    [source, ...source.querySelectorAll("*")].flatMap((element) =>
      getComputedStyle(element).fontFamily.split(",").map(bare),
    ),
  );
  const fonts = await fontRules(families);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><style>${fonts}</style><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(page)}</foreignObject></svg>`;
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("Vera UI: this browser cannot draw pictures.");
  pen.scale(scale, scale);
  pen.drawImage(image, 0, 0);
  return new Promise((done, fail) =>
    canvas.toBlob(
      (blob) => (blob ? done(blob) : fail(new Error("Vera UI: no picture."))),
      "image/png",
    ),
  );
}
