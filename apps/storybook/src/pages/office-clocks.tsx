import { type ReactElement, useEffect, useState } from "react";

const OFFICES = [
  { city: "New York", zone: "America/New_York" },
  { city: "Chicago", zone: "America/Chicago" },
  { city: "Los Angeles", zone: "America/Los_Angeles" },
] as const;
/** The office is open from 8:00 AM to 5:00 PM, Monday to Friday. */
const OPEN = 8;
const CLOSE = 17;

/** The time of day in a place, as hours: 12.5 is half past twelve. */
function clock(now: Date, zone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
      weekday: "short",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((part) => [part.type, part.value]),
  );
  const hour = Number(parts.hour) + Number(parts.minute) / 60;
  const free = parts.weekday === "Sat" || parts.weekday === "Sun";
  return {
    text: `${parts.hour}:${parts.minute}`,
    hour,
    open: !free && hour >= OPEN && hour < CLOSE,
  };
}

const x = (hour: number) => (hour / 24) * 100;

/**
 * A day as a ruler for each office, with a flag at the time it is there now. Before people have
 * signed in it already tells them something: who is at work to answer them.
 */
export function OfficeClocks(): ReactElement {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(timer);
  }, []);
  return (
    <ul aria-label="Our Offices Now" className="m-0 flex list-none flex-col gap-9 p-0">
      {OFFICES.map(({ city, zone }) => {
        const { text, hour, open } = clock(now, zone);
        return (
          <li key={city} className="flex flex-col gap-2.5">
            <div className="flex items-baseline gap-3">
              <span className="type-heading-02 text-text-primary">{city}</span>
              <span className="type-body-compact-01 text-text-secondary">
                {open ? "Open now" : "Closed now"}
              </span>
              <span className="ms-auto type-metric-02 text-text-primary tabular-nums">{text}</span>
            </div>
            <div aria-hidden="true" className="relative h-7">
              <span
                style={{ left: `${x(OPEN)}%`, width: `${x(CLOSE - OPEN)}%` }}
                className="absolute bottom-0 h-1.5 bg-blue-700"
              />
              {Array.from({ length: 97 }, (_, i) => i / 4).map((at) => (
                <span
                  key={at}
                  style={{ left: `${x(at)}%` }}
                  className={`absolute bottom-0 w-px ${
                    at % 6 === 0 ? "h-4" : at % 1 === 0 ? "h-2.5" : "h-1.5"
                  } ${at <= hour ? "bg-blue-200" : "bg-blue-600"}`}
                />
              ))}
              <span
                style={{ left: `${x(hour)}%` }}
                className="absolute bottom-0 h-full w-0.5 -translate-x-1/2 bg-white"
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
