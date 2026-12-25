import { formatAgo, RelativeTime, toDay, toInstant } from "@vera-ui/react";
import { expect, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { ago, ahead } from "./data";

const meta = preview.meta({
  title: "Data Display/Relative Time",
  component: RelativeTime,
  args: { date: ago(0, 0, 5) },
});

/** Hover, focus or press it for the exact date and time. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    const time = canvas.getByText(/5 min ago/);
    await userEvent.click(time);
    await expect(canvas.getByText(/\d{4}/)).toBeVisible();
    await userEvent.click(canvas.getByText(/\d{4}/));
    await expect(canvas.getByText(/5 min ago/)).toBeVisible();
  },
});

export const Range = meta.story({
  name: "From Now to Long Ago",
  render: () => (
    <dl className="grid grid-cols-[10rem_auto] gap-x-6 gap-y-2 type-body-compact-01">
      {(
        [
          ["Just happened", ago(0)],
          ["A few hours", ago(0, 3)],
          ["Yesterday", ago(1, 2)],
          ["This week", ago(4)],
          ["Older", ago(40)],
          ["Another year", ago(500)],
          ["Coming up", ahead(2, 1)],
          ["Never", null],
        ] as const
      ).map(([label, date]) => (
        <div key={label} className="contents">
          <dt className="text-text-secondary">{label}</dt>
          <dd>
            <RelativeTime date={date} />
          </dd>
        </div>
      ))}
    </dl>
  ),
});

/**
 * Records that must be exact, such as an audit log, always write the time out with its offset
 * from UTC, so two people in two countries read the same moment.
 */
export const Exact = meta.story({
  args: { format: "exact", date: "2026-12-18T09:42:00Z", timeZone: "America/New_York" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("December 18, 2026 at 4:42 AM (UTC-5)")).toBeVisible();
  },
});

/**
 * One moment, stored once in UTC and shown in four places. New York is five hours behind UTC in
 * December and four in July: give the name of a place, and daylight saving takes care of itself.
 */
export const AroundTheWorld = meta.story({
  render: () => (
    <table className="type-body-compact-01 [&_td]:py-1.5 [&_td]:pe-8 [&_th]:py-1.5 [&_th]:pe-8 [&_th]:text-start">
      <thead>
        <tr className="text-text-secondary">
          <th scope="col">Place</th>
          <th scope="col">Winter</th>
          <th scope="col">Summer</th>
        </tr>
      </thead>
      <tbody>
        {["UTC", "America/New_York", "America/Denver", "America/Los_Angeles"].map((zone) => (
          <tr key={zone} className="border-t border-border-subtle-01">
            <th scope="row" className="font-normal">
              {zone.split("/").at(-1)?.replace("_", " ")}
            </th>
            {["2026-12-18T09:42:00Z", "2026-07-18T09:42:00Z"].map((date) => (
              <td key={date}>
                <RelativeTime date={date} format="exact" timeZone={zone} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("December 18, 2026 at 9:42 AM (UTC)")).toBeVisible();
    await expect(canvas.getByText("December 18, 2026 at 4:42 AM (UTC-5)")).toBeVisible();
    await expect(canvas.getByText("July 18, 2026 at 5:42 AM (UTC-4)")).toBeVisible();
  },
});

/**
 * When the clocks go back, 1:30 AM comes twice in one night. The offset is the only thing that
 * tells the two apart. `toInstant` turns a day and a time people typed into the right moment.
 */
export const ClocksGoBack = meta.story({
  name: "When the Clocks Change",
  render: () => (
    <ul className="flex flex-col gap-2 type-body-compact-01">
      <li>
        <RelativeTime date="2026-11-01T05:30:00Z" format="exact" timeZone="America/New_York" />
      </li>
      <li>
        <RelativeTime date="2026-11-01T06:30:00Z" format="exact" timeZone="America/New_York" />
      </li>
    </ul>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("November 1, 2026 at 1:30 AM (UTC-4)")).toBeVisible();
    await expect(canvas.getByText("November 1, 2026 at 1:30 AM (UTC-5)")).toBeVisible();

    const at = (day: string, time: string, zone: string) =>
      toInstant(day, time, zone).toISOString().slice(0, 16);
    // An ordinary day, in winter and in summer.
    await expect(at("2026-12-27", "09:00", "America/Denver")).toBe("2026-12-27T16:00");
    await expect(at("2026-07-01", "09:00", "America/New_York")).toBe("2026-07-01T13:00");
    // 1:30 AM comes twice: the first one. 2:30 AM is skipped in March: an hour later.
    await expect(at("2026-11-01", "01:30", "America/New_York")).toBe("2026-11-01T05:30");
    await expect(at("2026-03-08", "02:30", "America/New_York")).toBe("2026-03-08T07:30");
    // Either side of the change on the same day.
    await expect(at("2026-11-01", "00:30", "America/New_York")).toBe("2026-11-01T04:30");
    await expect(at("2026-11-01", "09:00", "America/New_York")).toBe("2026-11-01T14:00");
    await expect(at("2026-03-08", "09:00", "America/New_York")).toBe("2026-03-08T13:00");
    // The day a moment falls on depends on the place.
    const late = Date.parse("2026-07-27T04:30:00Z");
    await expect(toDay(late, "America/New_York")).toBe("2026-07-27");
    await expect(toDay(late, "America/Chicago")).toBe("2026-07-26");

    // The day the clocks go back has 25 hours, and the evening before is still "yesterday".
    const night = Date.parse("2026-11-02T04:30:00Z");
    await expect(
      formatAgo(Date.parse("2026-10-31T20:00:00Z"), night, "en-US", "America/New_York"),
    ).toBe("yesterday");
  },
});

/** A due date or a birthday is a day, not a moment. Give "2026-12-27" and it never shifts. */
export const PlainDay = meta.story({
  render: () => (
    <ul className="flex flex-col gap-2 type-body-compact-01">
      {["America/New_York", "America/Los_Angeles"].map((zone) => (
        <li key={zone}>
          <RelativeTime date="2026-12-27" format="exact" timeZone={zone} />
        </li>
      ))}
      <li>
        <RelativeTime
          date="2026-12-27"
          timeZone="America/Los_Angeles"
          now={Date.parse("2026-12-26T20:00:00Z")}
        />
      </li>
    </ul>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("December 27, 2026")).toHaveLength(2);
    await expect(canvas.getByText("tomorrow")).toBeVisible();
  },
});
