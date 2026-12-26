import type { FormatSettings } from "@vera-ui/react";
import { wordsFor } from "@vera-ui/react/kit";
import { encode } from "uqr";
import { codeWords } from "../words";
import type { Drawn } from "./bars";

/** Joins squares that touch into one path, row by row. */
export function squaresToPath(
  rows: readonly (readonly boolean[])[],
  skip?: (x: number, y: number) => boolean,
): string {
  let path = "";
  rows.forEach((row, y) => {
    let from = -1;
    for (let x = 0; x <= row.length; x += 1) {
      const dark = Boolean(row[x]) && !skip?.(x, y);
      if (dark && from < 0) from = x;
      if (!dark && from >= 0) {
        path += `M${from} ${y}h${x - from}v1h-${x - from}z`;
        from = -1;
      }
    }
  });
  return path;
}

export type Correction = "low" | "medium" | "high";
/** How much of the width a logo takes. More than this and phones start to fail. */
export const LOGO = 0.22;

/** A QR code as one path. A logo leaves a hole in the middle, and gets the strongest repair. */
export function drawQr(
  value: string,
  { correction = "medium", logo = false }: { correction?: Correction; logo?: boolean } = {},
  settings?: FormatSettings,
): (Drawn & { hole: number }) | string {
  try {
    const { data, size } = encode(value, {
      ecc: logo ? "H" : correction === "high" ? "Q" : correction === "medium" ? "M" : "L",
      boostEcc: true,
      border: 0,
      // A tiny code has no room for a logo.
      minVersion: logo ? 3 : 1,
    });
    // An odd number of squares, so that the hole sits exactly in the middle.
    const hole = logo ? Math.floor((size * LOGO) / 2) * 2 + 1 : 0;
    const from = (size - hole) / 2;
    const inHole = (n: number) => n >= from && n < from + hole;
    return {
      width: size,
      height: size,
      path: squaresToPath(data, hole ? (x, y) => inHole(x) && inHole(y) : undefined),
      letters: [],
      quiet: 4,
      hole,
    };
  } catch {
    return wordsFor("codes", codeWords, settings).tooLongForQr;
  }
}

const quote = (text: string) => text.replace(/([\\;,:"])/g, "\\$1");

/** Texts that phones understand: join a network, save a contact, write an email. */
export const qrText = {
  /** Joins a wireless network. */
  wifi: ({ network, password }: { network: string; password?: string }) =>
    `WIFI:T:${password ? "WPA" : "nopass"};S:${quote(network)};${password ? `P:${quote(password)};` : ""};`,
  /** Saves a person to the contacts. */
  contact: ({
    name,
    company,
    role,
    phone,
    email,
    website,
  }: {
    name: string;
    company?: string;
    role?: string;
    phone?: string;
    email?: string;
    website?: string;
  }) => {
    const text = (value: string) => value.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");
    const cut = name.trim().lastIndexOf(" ");
    const last = cut < 0 ? "" : name.trim().slice(cut + 1);
    const first = cut < 0 ? name.trim() : name.trim().slice(0, cut);
    return [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${text(last)};${text(first)};;;`,
      `FN:${text(name.trim())}`,
      company && `ORG:${text(company)}`,
      role && `TITLE:${text(role)}`,
      phone && `TEL:${phone}`,
      email && `EMAIL:${email}`,
      website && `URL:${website}`,
      "END:VCARD",
    ]
      .filter(Boolean)
      .join("\n");
  },
  email: ({ to, subject }: { to: string; subject?: string }) =>
    `mailto:${to}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`,
};
