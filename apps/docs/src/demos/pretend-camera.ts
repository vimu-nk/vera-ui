import { type CodeKind, codeSvg } from "@vera-ui/barcodes";

interface Thing {
  kind: CodeKind;
  value: string;
  title: string;
  /** Degrees. */
  tilt: number;
  /** Seconds that it stays in the picture. */
  stays?: number;
}

const WIDE = 1280;
const TALL = 960;

async function picture(svg: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  return image;
}

const ease = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

/**
 * A made-up camera for the stories: boxes come past on a table, held by a hand that is never quite
 * still. The scanner reads them like the real thing.
 */
export function pretendCamera(things: readonly Thing[], loop = true) {
  return async (): Promise<MediaStream> => {
    const codes = await Promise.all(
      things.map(({ kind, value }) => picture(codeSvg(kind, value, 46))),
    );
    const canvas = document.createElement("canvas");
    canvas.width = WIDE;
    canvas.height = TALL;
    const paint = canvas.getContext("2d");
    if (!paint) throw new Error("No canvas");
    const begin = performance.now();
    const turns = things.map((each) => (each.stays ?? 3) + 1.2);
    const round = turns.reduce((sum, each) => sum + each, 0);
    const stream = canvas.captureStream(30);
    const draw = () => {
      const [track] = stream.getTracks();
      if (track?.readyState === "ended") return;
      const seconds = (performance.now() - begin) / 1000;
      let left = loop ? seconds % round : seconds;
      let at = 0;
      while (at < things.length - 1 && left > (turns[at] ?? 0)) {
        left -= turns[at] ?? 0;
        at += 1;
      }
      const thing = things[at];
      const code = codes[at];
      const stay = turns[at] ?? 0;
      // The table: warm wood in soft light.
      const wood = paint.createLinearGradient(0, 0, WIDE, TALL);
      wood.addColorStop(0, "#8d7a66");
      wood.addColorStop(1, "#5d4f42");
      paint.fillStyle = wood;
      paint.fillRect(0, 0, WIDE, TALL);
      paint.strokeStyle = "rgb(0 0 0 / 0.08)";
      paint.lineWidth = 3;
      for (let y = 90; y < TALL; y += 150) {
        paint.beginPath();
        paint.moveTo(0, y);
        paint.bezierCurveTo(400, y + 18, 800, y - 14, WIDE, y + 8);
        paint.stroke();
      }
      if (thing && code) {
        const enters = ease(left / 0.6);
        const leaves = loop || at < things.length - 1 ? ease((left - stay + 0.5) / 0.5) : 0;
        const x = WIDE / 2 + (1 - enters) * WIDE - leaves * WIDE + Math.sin(seconds * 1.1) * 14;
        const y = TALL / 2 + Math.cos(seconds * 0.9) * 10;
        paint.save();
        paint.translate(x, y);
        paint.rotate(((thing.tilt + Math.sin(seconds * 0.7) * 1.4) * Math.PI) / 180);
        paint.shadowColor = "rgb(0 0 0 / 0.45)";
        paint.shadowBlur = 50;
        paint.shadowOffsetY = 24;
        paint.fillStyle = "#c9a477";
        paint.fillRect(-440, -330, 880, 660);
        paint.shadowColor = "transparent";
        paint.fillStyle = "#b8925f";
        paint.fillRect(-440, -40, 880, 26);
        const scale = Math.min(560 / code.width, 330 / code.height);
        const [w, h] = [code.width * scale, code.height * scale];
        paint.fillStyle = "#fbfaf7";
        paint.fillRect(-w / 2 - 26, -h / 2 - 84, w + 52, h + 110);
        paint.fillStyle = "#1b1b1b";
        paint.font = '600 40px "IBM Plex Sans Variable", sans-serif';
        paint.fillText(thing.title, -w / 2 - 2, -h / 2 - 30, w);
        paint.drawImage(code, -w / 2, -h / 2, w, h);
        paint.restore();
      }
      requestAnimationFrame(draw);
    };
    draw();
    return stream;
  };
}
