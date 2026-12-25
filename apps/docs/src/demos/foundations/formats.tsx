import { FormatProvider, FormattedValue, RelativeTime, SegmentedControl } from "@vera-ui/react";
import { useState } from "react";

const places = {
  us: { locale: "en-US", units: "imperial", currency: "USD", timeZone: "America/New_York" },
  uk: { locale: "en-GB", units: "metric", currency: "GBP", timeZone: "Europe/London" },
  germany: { locale: "de-DE", units: "metric", currency: "EUR", timeZone: "Europe/Berlin" },
} as const;

export default function Example() {
  const [place, setPlace] = useState<keyof typeof places>("us");
  return (
    <div className="flex w-96 max-w-full flex-col gap-4">
      <SegmentedControl
        className="self-start"
        aria-label="Country"
        value={place}
        onValueChange={(next) => setPlace(next as keyof typeof places)}
        options={[
          { value: "us", label: "United States" },
          { value: "uk", label: "United Kingdom" },
          { value: "germany", label: "Germany" },
        ]}
      />
      <FormatProvider {...places[place]}>
        <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 type-body-01">
          <dt className="text-text-secondary">Amount</dt>
          <dd>
            <FormattedValue value={18420.5} type="currency" />
          </dd>
          <dt className="text-text-secondary">Distance</dt>
          <dd>
            <FormattedValue value={116} type="unit" unit="kilometer" />
          </dd>
          <dt className="text-text-secondary">Sent</dt>
          <dd>
            <RelativeTime date="2026-12-18T14:42:00Z" format="exact" />
          </dd>
          <dt className="text-text-secondary">Due Date</dt>
          <dd>
            <RelativeTime date="2027-01-15" format="exact" />
          </dd>
        </dl>
      </FormatProvider>
    </div>
  );
}
