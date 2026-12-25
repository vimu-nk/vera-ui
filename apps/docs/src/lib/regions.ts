import type { FormatSettings } from "@vera-ui/react";

export type RegionId = "us" | "uk" | "germany" | "india";

interface Region {
  id: RegionId;
  name: string;
  settings: Required<Pick<FormatSettings, "locale" | "currency">>;
}

/**
 * Places that write money, numbers and dates in clearly different ways. An app would take these
 * from the settings of the company or of the person who is signed in.
 */
export const REGIONS: readonly Region[] = [
  { id: "us", name: "United States", settings: { locale: "en-US", currency: "USD" } },
  { id: "uk", name: "United Kingdom", settings: { locale: "en-GB", currency: "GBP" } },
  { id: "germany", name: "Germany", settings: { locale: "de-DE", currency: "EUR" } },
  { id: "india", name: "India", settings: { locale: "en-IN", currency: "INR" } },
];

export const isRegion = (id: unknown): id is RegionId => REGIONS.some((each) => each.id === id);

export const settingsOf = (id: RegionId): Region["settings"] =>
  (REGIONS.find((each) => each.id === id) ?? REGIONS[0])?.settings ?? {
    locale: "en-US",
    currency: "USD",
  };
