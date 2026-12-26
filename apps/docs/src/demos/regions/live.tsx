import {
  Calendar,
  FormatProvider,
  type FormatSettings,
  FormattedValue,
  KeyValueList,
  RelativeTime,
  SegmentedControl,
  Select,
} from "@vera-ui/react";
import { useState } from "react";

const LANGUAGES = [
  { value: "en-US", label: "English, United States" },
  { value: "en-GB", label: "English, United Kingdom" },
  { value: "de-DE", label: "German, Germany" },
  { value: "en-IN", label: "English, India" },
];
const CURRENCIES = [
  { value: "USD", label: "US Dollar" },
  { value: "GBP", label: "Pound Sterling" },
  { value: "EUR", label: "Euro" },
  { value: "INR", label: "Indian Rupee" },
];
const TIME_ZONE = "America/New_York";
const PICKUP = new Date(2026, 11, 28);

export default function Example() {
  const [locale, setLocale] = useState("en-US");
  const [currency, setCurrency] = useState("USD");
  const [units, setUnits] = useState<FormatSettings["units"]>("metric");
  const [clock, setClock] = useState("12");
  return (
    <FormatProvider
      locale={locale}
      currency={currency}
      units={units}
      hourCycle={clock === "12" ? 12 : 24}
      timeZone={TIME_ZONE}
    >
      <div className="grid w-full max-w-2xl items-start gap-x-10 gap-y-6 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex flex-col gap-3">
          <Select
            aria-label="Language"
            items={LANGUAGES}
            value={locale}
            onValueChange={(next) => setLocale(String(next))}
          />
          <Select
            aria-label="Currency"
            items={CURRENCIES}
            value={currency}
            onValueChange={(next) => setCurrency(String(next))}
          />
          <SegmentedControl
            aria-label="Units"
            fullWidth
            value={units}
            onValueChange={(next) => setUnits(next as FormatSettings["units"])}
            options={[
              { value: "metric", label: "Metric" },
              { value: "imperial", label: "Imperial" },
            ]}
          />
          <SegmentedControl
            aria-label="Clock"
            fullWidth
            value={clock}
            onValueChange={setClock}
            options={[
              { value: "12", label: "12 Hours" },
              { value: "24", label: "24 Hours" },
            ]}
          />
          <KeyValueList
            className="mt-3"
            items={[
              { label: "Freight", value: <FormattedValue value={1284500.5} type="currency" /> },
              {
                label: "Distance",
                value: <FormattedValue value={346} type="unit" unit="kilometer" />,
              },
              {
                label: "Pickup",
                value: <RelativeTime date="2026-12-28T19:30:00Z" format="exact" />,
              },
            ]}
          />
        </div>
        <Calendar mode="single" selected={PICKUP} defaultMonth={PICKUP} />
      </div>
    </FormatProvider>
  );
}
