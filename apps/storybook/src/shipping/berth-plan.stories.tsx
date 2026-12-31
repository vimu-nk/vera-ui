import { UnplannedList } from "@vera-ui/react";
import {
  BerthPlan,
  type BerthPlanProps,
  type BerthVessel,
  berthProblems,
  findBerths,
  placeInBerth,
} from "@vera-ui/shipping";
import { type ReactElement, useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { wait } from "../planning/data";
import { arriving, asWork, closures, day, quay, TODAY, tide, vessels, ZONE } from "./data-port";

const meta = preview.meta({
  title: "Shipping/Berth Plan",
  component: BerthPlan,
  parameters: { layout: "padded" },
});

const rules = { quay, closures, tide };

function Terminal({
  start = vessels,
  fails,
  ...props
}: Partial<BerthPlanProps> & {
  start?: readonly BerthVessel[];
  fails?: string;
}): ReactElement {
  const [all, setAll] = useState(start);
  return (
    <BerthPlan
      label="South Terminal"
      {...rules}
      vessels={all}
      timeZone={ZONE}
      defaultDate={TODAY}
      cranes={11}
      onChange={async ({ vessel, position, start, end }) => {
        await wait(500);
        if (fails) throw new Error(fails);
        setAll((old) =>
          old.map((each) => (each.id === vessel.id ? { ...each, position, start, end } : each)),
        );
      }}
      {...props}
    />
  );
}

/**
 * Drag a vessel along the quay or to another time. A vessel that is alongside can
 * only leave earlier or later. With the keyboard: Space, arrow keys, Space.
 */
export const Overview = meta.story({
  render: () => <Terminal />,
  play: async ({ canvas }) => {
    const block = canvas.getByRole("button", { name: /^Vera Pearl/ });
    block.focus();
    await userEvent.keyboard(" {ArrowDown}{ArrowRight}{ArrowRight} ");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: /^Vera Pearl.*750 m to 972 m/ })).toBeVisible(),
    );
    // The meters beside the quay have all their digits.
    for (const each of canvas.getAllByText(/^[\d,]+ m$/, { selector: "text" })) {
      const quay = each.closest("svg") as SVGSVGElement;
      await expect(each.getBoundingClientRect().left).toBeGreaterThanOrEqual(
        quay.getBoundingClientRect().left,
      );
    }
    await settled();
  },
});

/** The same move without dragging: open the vessel and press Move To. */
export const MoveTo = meta.story({
  name: "Move To",
  render: () => <Terminal />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^Vera Pearl/ }));
    await userEvent.click(await screen.findByRole("button", { name: "Move To…" }));
    const form = within(await screen.findByRole("dialog"));
    const meters = form.getByRole("textbox", { name: "Starts at (m)" });
    await userEvent.clear(meters);
    await userEvent.type(meters, "840{Tab}");
    await waitFor(() => expect(form.getByText("Overlaps Vera Monsoon")).toBeVisible());
    await settled();
  },
});

/** Vessels without a berth wait in a list. Drag one onto the quay, or press Find a Time. */
export const Arriving = meta.story({
  name: "Vessels Without a Berth",
  render: function Render() {
    const [all, setAll] = useState<readonly BerthVessel[]>([...vessels, ...arriving]);
    const waiting = all.filter((each) => each.position === undefined);
    const find = (id: string) => all.find((each) => each.id === id) as BerthVessel;
    const berth = (id: string, to: Pick<BerthVessel, "position" | "start" | "end">) =>
      setAll((old) => old.map((each) => (each.id === id ? { ...each, ...to } : each)));
    return (
      <div className="flex items-start gap-4 max-lg:flex-col">
        <UnplannedList
          className="w-72 shrink-0 max-lg:w-full"
          label="Arriving Vessels"
          items={waiting.map(asWork)}
          resources={quay.berths}
          resourceLabel="Berth"
          timeZone={ZONE}
          suggest={(item) =>
            findBerths(find(item.id), all, rules).map(({ berth, start, end }) => ({
              resource: berth.id,
              start,
              end,
            }))
          }
          judge={(item, place) => {
            const vessel = find(item.id);
            const at = placeInBerth(rules, vessel, place, all);
            const words = at
              ? berthProblems(
                  vessel,
                  { row: at.position, from: Number(at.start), to: Number(at.end) },
                  all,
                  rules,
                  (moment) =>
                    new Intl.DateTimeFormat("en-US", { timeStyle: "short", timeZone: ZONE }).format(
                      moment,
                    ),
                )
              : [];
            return { words, blocked: false, pushed: [] };
          }}
          onPlan={(item, place) => {
            const at = placeInBerth(rules, find(item.id), place, all);
            if (at) berth(item.id, at);
          }}
        />
        <BerthPlan
          className="min-w-0 flex-1 max-lg:w-full"
          label="South Terminal"
          {...rules}
          vessels={all}
          timeZone={ZONE}
          defaultDate={TODAY}
          cranes={11}
          onChange={({ vessel, position, start, end }) =>
            berth(vessel.id, { position, start, end })
          }
        />
      </div>
    );
  },
});

/** An app can forbid a place: feeders only at Berth 4. */
export const OwnRules = meta.story({
  name: "Your Own Rules",
  render: () => (
    <Terminal
      whenBusy="block"
      check={(vessel, { position }) =>
        position + vessel.length > 1000 && vessel.length > 200 ? "Berth 4 is for feeders" : null
      }
    />
  ),
});

/** She glides back, and the message of the error says why. */
export const SavingFails = meta.story({
  name: "When Saving Fails",
  render: () => <Terminal fails="The pilot station has closed the channel." />,
  play: async ({ canvas }) => {
    canvas.getByRole("button", { name: /^Vera Pearl/ }).focus();
    await userEvent.keyboard(" {ArrowRight}{ArrowRight} ");
    await waitFor(() => expect(canvas.getByText(/Vera Pearl is back where it was/)).toBeVisible(), {
      timeout: 4000,
    });
    await settled();
  },
});

export const Week = meta.story({
  name: "A Whole Week",
  render: () => <Terminal start={[...vessels, ...week()]} defaultView="7" />,
});

const week = (): BerthVessel[] =>
  arriving.map((each, i) => ({
    ...each,
    position: [420, 20, 1010][i] ?? 0,
    start: shift(each.start, i),
    end: shift(each.end, i),
  }));
const shift = (value: BerthVessel["start"], by: number) =>
  new Date(Number(value) + (by + 1) * 86_400_000);

/** On a phone the quay is a list, and Move To is in the details. */
export const OnPhone = meta.story({
  name: "On a Phone",
  render: () => (
    <div className="max-w-[360px]">
      <Terminal defaultView="1" defaultDate={day(1)} />
    </div>
  ),
});
