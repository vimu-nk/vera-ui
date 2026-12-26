import { useFormat } from "@vera-ui/react";
import { useWords } from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useMemo, useRef } from "react";
import { CodeDrawing } from "../lib/code-drawing";
import { Plate } from "../lib/plate";
import { type Correction, drawQr } from "../lib/qr";
import { codeWords } from "../words";

export interface QrCodeProps {
  /** The text or link inside. `qrText` writes the ones for networks, contacts and emails. */
  value: string;
  /** What it is for, in Title Case: "Ticket for Nicole". Also names the downloaded file. */
  label: string;
  /** Width in pixels, with the white edge. @default 160 */
  size?: number;
  /**
   * How much of the code may be dirty or torn before it stops working: about 7, 15 or 25 percent.
   * @default "medium"
   */
  correction?: Correction;
  /** The address of a square picture for the middle. The code then repairs itself the most. */
  logo?: string;
  /** Under the code: what happens when people scan it. */
  caption?: ReactNode;
  /** Shows Copy and Download. */
  actions?: boolean;
  className?: string;
}

/**
 * A QR code for any text or link. It stays black on white in the dark theme and always has the
 * white edge that phones need. Say beside it what it opens, and give people who are already on
 * their phone a normal link as well.
 */
export function QrCode({
  value,
  label,
  size = 160,
  correction = "medium",
  logo,
  caption,
  actions = false,
  className,
}: QrCodeProps): ReactElement {
  const settings = useFormat();
  const words = useWords("codes", codeWords);
  const svg = useRef<SVGSVGElement>(null);
  const drawn = useMemo(
    () => (value ? drawQr(value, { correction, logo: Boolean(logo) }, settings) : words.nothing),
    [value, correction, logo, settings, words],
  );
  const problem = typeof drawn === "string" ? drawn : undefined;
  return (
    <Plate
      code={svg}
      name={label}
      caption={caption}
      actions={actions}
      problem={problem}
      width={size}
      className={className}
    >
      {typeof drawn !== "string" && (
        // A new code fades in, so people notice that the old one no longer counts.
        <div key={value} className="animate-enter reduced-motion:animate-none">
          <CodeDrawing
            ref={svg}
            drawn={drawn}
            label={words.qrPicture(label)}
            logo={logo}
            hole={drawn.hole}
            className="h-auto max-w-full"
            style={{ width: size - 10 }}
          />
        </div>
      )}
    </Plate>
  );
}
