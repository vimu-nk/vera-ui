/** Codes are always black on white, in every theme: scanners need the contrast. */
export const INK = "#000";
export const PAPER = "#fff";

async function asData(url: string): Promise<string> {
  if (url.startsWith("data:")) return url;
  const blob = await (await fetch(url)).blob();
  return new Promise((done, fail) => {
    const reader = new FileReader();
    reader.onload = () => done(String(reader.result));
    reader.onerror = () => fail(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** The drawing as a file of its own, with any logo inside it. */
export async function svgText(svg: SVGSVGElement): Promise<string> {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  for (const name of ["class", "style", "role", "aria-label", "aria-hidden"])
    copy.removeAttribute(name);
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  for (const image of copy.querySelectorAll("image")) {
    const href = image.getAttribute("href");
    if (href) image.setAttribute("href", await asData(href));
  }
  return new XMLSerializer().serializeToString(copy);
}

/** The drawing as a picture, at least `wide` pixels wide, with every square on whole pixels. */
export async function pngBlob(svg: SVGSVGElement, wide = 1000): Promise<Blob> {
  const { width, height } = svg.viewBox.baseVal;
  const scale = Math.max(1, Math.ceil(wide / width));
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(await svgText(svg))}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot make the picture.");
  context.imageSmoothingEnabled = false;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((done, fail) =>
    canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error("No picture"))), "image/png"),
  );
}

export function saveFile(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** A safe name for a file: "Ticket for Nicole" becomes "ticket-for-nicole". */
export const fileName = (label: string): string =>
  label
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "code";
