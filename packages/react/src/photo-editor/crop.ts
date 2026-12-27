/** How a photo lies behind its frame. Distances are shares of the frame, so any size can show it. */
export interface PhotoView {
  /** 1 fills the frame exactly. */
  zoom: number;
  x: number;
  y: number;
  /** Quarter turns to the right, in degrees. */
  turn: number;
}

export interface PhotoSize {
  width: number;
  height: number;
}

export const MAX_ZOOM = 4;

/** The photo always fills the frame, so nobody saves a picture with an empty edge. */
export function keepFilled(view: PhotoView, { width, height }: PhotoSize): PhotoView {
  const zoom = Math.min(MAX_ZOOM, Math.max(1, view.zoom));
  const short = Math.min(width, height);
  const sideways = view.turn % 180 !== 0;
  const hold = (at: number, side: number) => {
    const room = Math.max(0, ((side / short) * zoom - 1) / 2);
    return Math.min(room, Math.max(-room, at));
  };
  return {
    zoom,
    turn: view.turn,
    x: hold(view.x, sideways ? height : width),
    y: hold(view.y, sideways ? width : height),
  };
}

/** Zooms around a spot, counted from the middle of the frame, so the spot stays where it is. */
export function zoomAt(view: PhotoView, zoom: number, x: number, y: number): PhotoView {
  const to = Math.min(MAX_ZOOM, Math.max(1, zoom));
  const ratio = to / view.zoom;
  return { ...view, zoom: to, x: x - (x - view.x) * ratio, y: y - (y - view.y) * ratio };
}

/** Turns around the middle of the frame: what is in the middle stays there. */
export const turned = (view: PhotoView): PhotoView => ({
  ...view,
  turn: view.turn + 90,
  x: -view.y,
  y: view.x,
});

/** Draws what is in the frame as a square picture. */
export function cutOut(
  photo: HTMLImageElement,
  view: PhotoView,
  pixels: number,
  type: string,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = pixels;
  canvas.height = pixels;
  const pen = canvas.getContext("2d");
  const { naturalWidth: width, naturalHeight: height } = photo;
  if (pen) {
    pen.imageSmoothingQuality = "high";
    pen.translate(pixels / 2 + view.x * pixels, pixels / 2 + view.y * pixels);
    pen.rotate((view.turn * Math.PI) / 180);
    const scale = (pixels / Math.min(width, height)) * view.zoom;
    pen.scale(scale, scale);
    pen.drawImage(photo, -width / 2, -height / 2);
  }
  return new Promise((done, fail) =>
    canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error("No picture"))), type, 0.9),
  );
}
