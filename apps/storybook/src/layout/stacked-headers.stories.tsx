import { Button, Lozenge, StackedHeaders, StackedSection } from "@vera-ui/react";
import type { ReactNode } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Layout/Stacked Headers",
  component: StackedHeaders,
  parameters: { layout: "padded" },
  args: { children: null },
});

/* Three levels: region, branch and team. */
const branches = [
  {
    name: "New York",
    branches: [
      {
        name: "New York Head Office",
        teams: [
          ["Finance", ["Diana Shaw", "Roger Foster", "Karen Parker", "Nathan Dixon"]],
          ["People and Pay", ["Marian Jamieson", "Theresa Johnson", "Isabel Graham"]],
          [
            "Customer Service",
            ["Kevin Bennett", "Hilary Wickham", "Steven Palmer", "Angela King", "Terence Nelson"],
          ],
        ],
      },
      {
        name: "Yonkers Workshop",
        teams: [
          ["Mechanics", ["Lawrence Mason", "Patrick Rutherford", "Gavin Harris", "Scott King"]],
          ["Parts Store", ["Vivian Kirkpatrick", "Nicole Parker", "Craig Allen"]],
        ],
      },
    ],
  },
  {
    name: "Chesapeake",
    branches: [
      {
        name: "Baltimore Branch",
        teams: [
          ["Sales", ["Ross St John", "Alice Grantham", "Megan Ingram", "Dennis Randall"]],
          ["Drivers", ["Oscar Weatherby", "James Sinclair", "Max Pearson", "Samuel Kingsley"]],
        ],
      },
      {
        name: "Atlantic City Branch",
        teams: [["Sales", ["Yvette Rawlinson", "Ivan Fraser", "Polly Abernathy"]]],
      },
    ],
  },
  {
    name: "Upstate New York",
    branches: [
      {
        name: "Albany Branch",
        teams: [
          ["Sales", ["Bradley Edwards", "Sharon Newton", "Russell Jefferson"]],
          ["Warehouse", ["Toby Armstrong", "Kathleen Hetherington", "Ashton Lockwood"]],
        ],
      },
    ],
  },
] as const;
const people = (list: readonly { teams: readonly (readonly [string, readonly string[]])[] }[]) =>
  list.flatMap((each) => each.teams.flatMap(([, names]) => names)).length;

const Rows = ({ of, indent = 0 }: { of: readonly string[]; indent?: number }) => (
  <ul className="m-0 list-none p-0">
    {of.map((name) => (
      <li
        key={name}
        style={{ paddingInlineStart: 16 + indent * 16 }}
        className="flex h-10 items-center border-b border-border-subtle-01 pe-4 type-body-compact-01 text-text-primary"
      >
        {name}
      </li>
    ))}
  </ul>
);

/** A box with room to scroll, as it would sit on a page. */
const Frame = ({ children }: { children: ReactNode }) => (
  <div className="max-w-2xl overflow-clip rounded-box border border-box-border bg-box-background">
    {children}
  </div>
);

const Directory = ({ collapsible = false }: { collapsible?: boolean }) => (
  <Frame>
    <StackedHeaders label="People by Branch" maxHeight="30rem" progress>
      {branches.map((province) => (
        <StackedSection
          key={province.name}
          title={province.name}
          note={`${people(province.branches)} people`}
          collapsible={collapsible}
        >
          {province.branches.map((branch) => (
            <StackedSection
              key={branch.name}
              title={branch.name}
              note={people([branch])}
              collapsible={collapsible}
            >
              {branch.teams.map(([team, names]) => (
                <StackedSection
                  key={team}
                  title={team}
                  note={names.length}
                  collapsible={collapsible}
                >
                  <Rows of={names} indent={3} />
                </StackedSection>
              ))}
            </StackedSection>
          ))}
        </StackedSection>
      ))}
    </StackedHeaders>
  </Frame>
);

const scrollBox = (canvasElement: HTMLElement) =>
  canvasElement.querySelector("[aria-label$='Scrollable']") as HTMLElement;
const heldIn = (canvasElement: HTMLElement) =>
  [...canvasElement.querySelectorAll("[data-held=top]")].map(
    (header) => header.querySelector("h2,h3,h4")?.textContent,
  );

/**
 * The pattern to reach for first. Each header stays until its section ends, right under the
 * headers around it, so people always see the whole path: region, branch and team.
 * Press a header to go back to the start of its section.
 */
export const Nested = meta.story({
  render: () => <Directory />,
  play: async ({ canvas, canvasElement }) => {
    const box = scrollBox(canvasElement);
    box.scrollTo({ top: 560, behavior: "instant" });
    await waitFor(() =>
      expect(heldIn(canvasElement)).toEqual([
        "New York",
        "New York Head Office",
        "Customer Service",
      ]),
    );
    await userEvent.click(canvas.getByRole("button", { name: "New York Head Office" }));
    // It stops right under New York, not behind it.
    await waitFor(() => expect(Math.abs(box.scrollTop)).toBeLessThan(2));
    box.scrollTo({ top: 560, behavior: "instant" });
    await waitFor(() => expect(heldIn(canvasElement).length).toBe(3));
  },
});

/* A driver's week. */
const week = [
  [
    "Monday, December 21",
    ["Fulton Market", "City Office", "Midtown", "Murray Hill", "Gramercy", "Red Hook"],
  ],
  ["Tuesday, December 22", ["Yonkers", "New Rochelle", "White Plains", "Rye", "Scarsdale"]],
  ["Wednesday, December 23", ["Astoria", "Flushing", "Harlem", "Chelsea", "Tribeca", "Bushwick"]],
  ["Thursday, December 24", ["Baltimore Quay", "Hastings", "Annapolis", "Cape May"]],
  ["Friday, December 25", ["No Deliveries"]],
  ["Saturday, December 26", ["Albany", "Syracuse", "Utica", "Ithaca", "Binghamton"]],
  ["Sunday, December 27", ["Newark", "Hoboken", "Paterson", "Clifton", "Edison", "Trenton"]],
] as const;

/**
 * Headers that have gone by stay, each a slim tab behind the next, like cards in a file. Good
 * for a short run of equal parts, such as the days of a week.
 */
export const Pile = meta.story({
  render: () => (
    <Frame>
      <StackedHeaders label="Deliveries This Week" mode="pile" maxHeight="30rem">
        {week.map(([day, stops]) => (
          <StackedSection
            key={day}
            title={day}
            note={stops.length === 1 ? undefined : `${stops.length} stops`}
            actions={
              <Button size="sm" variant="ghost">
                Open Route
              </Button>
            }
          >
            <Rows of={stops} />
          </StackedSection>
        ))}
      </StackedHeaders>
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const box = scrollBox(canvasElement);
    box.scrollTo({ top: 760, behavior: "instant" });
    await waitFor(() =>
      expect(heldIn(canvasElement).slice(0, 2)).toEqual([
        "Monday, December 21",
        "Tuesday, December 22",
      ]),
    );
  },
});

const order = [
  [
    "Customer",
    "Lansdowne Fresh Foods",
    [
      "Contact: Diana Shaw",
      "Phone: (312) 555-0123",
      "Account opened in March 2019",
      "Credit limit: $20,000",
    ],
  ],
  [
    "Items",
    "12 items",
    [
      "Rice, 25 kg",
      "Red Lentils, 10 kg",
      "Coconut Oil, 5 L",
      "Sugar, 50 kg",
      "Flour, 25 kg",
      "Tea, 5 kg",
      "Milk Powder, 1 kg",
      "Tinned Fish, 48 pack",
      "Chilli Powder, 2 kg",
      "Salt, 10 kg",
      "Soap, 72 pack",
      "Matches, 100 pack",
    ],
  ],
  [
    "Delivery",
    "December 24, 2026",
    [
      "Bay 4, New York Warehouse",
      "Driver: Oscar Weatherby",
      "Truck: KGC-9219",
      "Leaves at 6:30 AM",
      "Arrives by 9:00 AM",
    ],
  ],
  [
    "Payment",
    "Part paid",
    ["Total: $4,860", "Paid: $2,000", "Left to pay: $2,860", "Due on January 7, 2027"],
  ],
  ["Documents", "3 files", ["Order.pdf", "Packing List.pdf", "Insurance.pdf"]],
  [
    "History",
    undefined,
    [
      "Order placed on December 18",
      "Credit checked on December 19",
      "Packed on December 22",
      "Bay booked on December 22",
      "Driver told on December 22",
      "Waiting to load",
    ],
  ],
] as const;

/**
 * Every header is always in view: the ones that have gone by at the top, the ones still to come
 * at the bottom. People see all the parts of a record at once, and any one is a press away.
 */
export const BothEnds = meta.story({
  render: () => (
    <Frame>
      <StackedHeaders label="Order 20418" mode="ends" maxHeight="32rem">
        {order.map(([part, note, lines]) => (
          <StackedSection
            key={part}
            title={part}
            note={part === "Payment" ? <Lozenge tone="warning">{note}</Lozenge> : note}
          >
            <Rows of={lines} />
          </StackedSection>
        ))}
      </StackedHeaders>
    </Frame>
  ),
  play: async ({ canvas, canvasElement }) => {
    const box = scrollBox(canvasElement);
    const inside = (el: Element) => {
      const at = el.getBoundingClientRect();
      const room = box.getBoundingClientRect();
      return at.top >= room.top - 1 && at.top < room.bottom - 20;
    };
    await expect(canvas.getAllByRole("heading").every(inside)).toBe(true);
    await userEvent.click(canvas.getByRole("button", { name: "Delivery" }));
    await waitFor(() => expect(heldIn(canvasElement)).toContain("Items"));
    await waitFor(() => expect(canvas.getByText("Driver: Oscar Weatherby")).toBeVisible());
    await expect(canvas.getAllByRole("heading").every(inside)).toBe(true);
  },
});

const words = [
  "Everyone gets paid on the last working day of the month. If that day is a holiday, pay arrives the day before.",
  "Tell your manager as early as you can, so the team can plan around it. You can see how many days you have left on your profile.",
  "We review this once a year, in March, together with each department. Changes start from the first of April.",
  "Keep the receipt. Photos are fine, as long as the date and the total are easy to read.",
];
const handbook = [
  ["Pay", ["When You Are Paid", "Overtime", "Bonuses"]],
  ["Time Off", ["Vacation", "Sick Leave", "Public Holidays"]],
  ["Expenses", ["Travel", "Meals", "Phone and Internet"]],
] as const;

/**
 * The calmest one, and the best on a phone. Headers scroll away with the page, and one slim line
 * says where people are. Every part of the line goes back to that section.
 */
export const Path = meta.story({
  name: "One Line",
  render: () => (
    <Frame>
      <StackedHeaders label="Staff Handbook" mode="path" maxHeight="30rem" progress>
        {handbook.map(([chapter, parts], c) => (
          <StackedSection key={chapter} title={chapter}>
            {parts.map((part, p) => (
              <StackedSection key={part} title={part} className="px-4 py-3">
                {words.map((_, i) => (
                  <p
                    key={words[(i + c + p) % 4]}
                    className="mt-0 mb-3 type-body-01 text-text-primary"
                  >
                    {words[(i + c + p) % 4]}
                  </p>
                ))}
              </StackedSection>
            ))}
          </StackedSection>
        ))}
      </StackedHeaders>
    </Frame>
  ),
  play: async ({ canvas, canvasElement }) => {
    const box = scrollBox(canvasElement);
    box.scrollTo({ top: box.scrollHeight * 0.5, behavior: "instant" });
    const line = await canvas.findByRole("navigation", { name: "Where You Are" });
    await waitFor(() => expect(line).toHaveTextContent("Time Off"));
    await waitFor(() => expect(getComputedStyle(line).opacity).toBe("1"));
  },
});

/** Sections people can fold. Folding one from a header that is held in view keeps their place. */
export const Folding = meta.story({
  render: () => <Directory collapsible />,
  play: async ({ canvas, canvasElement }) => {
    const box = scrollBox(canvasElement);
    box.scrollTo({ top: 500, behavior: "instant" });
    await waitFor(() => expect(heldIn(canvasElement)).toContain("New York Head Office"));
    const header = canvas.getByRole("button", { name: "New York Head Office" });
    await userEvent.click(header);
    await expect(header).toHaveAttribute("aria-expanded", "false");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Yonkers Workshop" })).toBeVisible(),
    );
  },
});

/** With the page scrolling, below a header that is already fixed. `top` is that header's height. */
export const OnAPage = meta.story({
  name: "On a Page",
  parameters: { layout: "fullscreen", docs: { story: { inline: false, height: "480px" } } },
  render: () => (
    <div className="bg-background">
      <div className="sticky top-0 z-(--vera-z-nav) flex h-12 items-center border-b border-border-subtle-01 bg-layer-01 px-4 type-heading-compact-01 text-text-primary">
        Deliveries
      </div>
      <StackedHeaders top={48} progress className="bg-layer-01">
        {week.map(([day, stops]) => (
          <StackedSection key={day} title={day} note={`${stops.length}`}>
            <StackedSection title="Morning">
              <Rows of={stops.slice(0, 3)} indent={1} />
            </StackedSection>
            {stops.length > 3 && (
              <StackedSection title="Afternoon">
                <Rows of={stops.slice(3)} indent={1} />
              </StackedSection>
            )}
          </StackedSection>
        ))}
      </StackedHeaders>
    </div>
  ),
  play: async ({ canvasElement }) => {
    window.scrollTo({ top: 700, behavior: "instant" });
    await waitFor(() => expect(heldIn(canvasElement).length).toBe(2));
  },
});
