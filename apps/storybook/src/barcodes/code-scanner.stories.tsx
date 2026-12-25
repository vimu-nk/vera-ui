import {
  type CodeKind,
  CodeScanner,
  codeSvg,
  readPicture,
  type ScannedCode,
  type ScanVerdict,
} from "@vera-ui/barcodes";
import { useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled, wait } from "../layout/settled";
import { pretendCamera } from "./camera";

const meta = preview.meta({
  title: "Barcodes and Labels/Code Scanner",
  component: CodeScanner,
  parameters: { layout: "padded" },
  args: { label: "Scan the Boxes", onScan: () => {} },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-xl">
        <Story />
      </div>
    ),
  ],
});

const boxes = pretendCamera([
  { kind: "ean13", value: "9521234543213", title: "Drill Bits, 10 Pieces", tilt: -7 },
  { kind: "qr", value: "https://example.com/a/VW-004821", title: "Forklift 12", tilt: 11 },
  { kind: "code128", value: "LT-90417", title: "Return to Lansdowne Traders", tilt: 4 },
]);

const known: Record<string, ScanVerdict> = {
  "9521234543213": { tone: "good", message: "Drill Bits, 10 Pieces" },
  "https://example.com/a/VW-004821": { tone: "warn", message: "Forklift 12 needs its check" },
  "LT-90417": { tone: "bad", message: "This box belongs to Lansdowne Traders" },
};
const look = ({ value }: ScannedCode): ScanVerdict =>
  known[value] ?? { tone: "bad", message: `${value} is not on this order` };

/**
 * It keeps going, one code after the other. The frame springs onto each code and shows what your
 * app says about it. This story uses a made-up camera.
 */
export const OneAfterAnother = meta.story({
  args: { source: boxes, onScan: look },
  play: async () => {
    // Shown on the picture, and read out.
    await waitFor(() => expect(screen.getAllByText("Drill Bits, 10 Pieces").length).toBe(2), {
      timeout: 15_000,
    });
    await settled();
  },
});

/**
 * Your own camera. Nothing leaves this device. Try it with any code on your desk. Where the page
 * may not use a camera, as in an online preview, read a photo or type the code instead.
 */
export const YourCamera = meta.story({
  name: "Your Own Camera",
  args: { label: "Scan Anything" },
});

/** Stops at the first code, for a form or a gate. The app may take a moment to answer. */
export const Once = meta.story({
  name: "One Code Only",
  args: {
    label: "Scan the Visitor Pass",
    once: true,
    kinds: ["qr"],
    source: pretendCamera(
      [{ kind: "qr", value: "PASS-7731", title: "Visitor Pass", tilt: -9, stays: 60 }],
      false,
    ),
    onScan: async () => {
      await wait(600);
      return { tone: "good", message: "Welcome, Nicole Parker" };
    },
  },
  play: async () => {
    await waitFor(() => expect(screen.getByRole("button", { name: "Scan Again" })).toBeVisible(), {
      timeout: 15_000,
    });
    await settled();
  },
});

/** When the browser says no, people read how to change it, and can still type the code. */
export const Blocked = meta.story({
  name: "Camera Blocked",
  args: {
    source: () => Promise.reject(new DOMException("No", "NotAllowedError")),
    onScan: look,
  },
  play: async () => {
    await waitFor(() => expect(screen.getByText("The Camera Is Blocked")).toBeVisible());
    await userEvent.type(screen.getByLabelText("Type the Code"), "PO-1{Enter}");
    // Turned down, so it comes back to be corrected.
    await waitFor(() => expect(screen.getByLabelText("Type the Code")).toHaveValue("PO-1"));
    await settled();
  },
});

const KINDS: [CodeKind, string][] = [
  ["qr", "https://example.com/a/VW-004821"],
  ["ean13", "9521234543213"],
  ["ean8", "95200002"],
  ["itf14", "19521234543210"],
  ["code39", "BAY 04"],
  ["code128", "VW-004821"],
  ["gs1-128", "(01)09521234543213(17)271231(10)B2041"],
  ["datamatrix", "VW-004821"],
  ["gs1-datamatrix", "(01)09521234543213(10)B2041"],
  ["pdf417", "WAYBILL 2026-4821 NEW YORK TO ALBANY"],
];

/** Every kind that Vera draws is drawn here and read back from its picture. */
export const ReadBack = meta.story({
  name: "Drawn and Read Back",
  render: function ReadBackStory() {
    const [read, setRead] = useState<string[]>();
    const run = async () => {
      const all: string[] = [];
      for (const [kind, value] of KINDS) {
        const [found] = await readPicture(new Blob([await toPng(codeSvg(kind, value))]));
        all.push(found ? `${found.kind} ${found.value}` : "nothing");
      }
      setRead(all);
    };
    return (
      <div className="flex flex-col items-start gap-4">
        <button type="button" className="type-body-01 underline" onClick={run}>
          Read All
        </button>
        <ul className="m-0 flex list-none flex-col gap-1 p-0 type-code-01">
          {KINDS.map(([kind, value], i) => (
            <li key={kind}>
              {kind} {value} {read && (read[i] === `${kind} ${value}` ? "✓" : `✗ ${read[i]}`)}
            </li>
          ))}
        </ul>
      </div>
    );
  },
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Read All" }));
    await waitFor(() => expect(screen.getAllByText(/✓/)).toHaveLength(KINDS.length), {
      timeout: 14_000,
    });
  },
});

async function toPng(svg: string): Promise<Blob> {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext("2d")?.drawImage(image, 0, 0);
  return new Promise((done) => canvas.toBlob((blob) => blob && done(blob)));
}
