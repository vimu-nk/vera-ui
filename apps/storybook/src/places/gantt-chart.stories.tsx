import { GanttChart, type GanttChartProps, type GanttTask } from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { MONDAY, wait, ZONE } from "../planning/data";
import { payroll } from "./data-projects";

const meta = preview.meta({
  title: "Projects, People and Places/Gantt Chart",
  component: GanttChart,
  parameters: { layout: "padded" },
});

function Project({
  start = payroll,
  fails,
  ...props
}: Partial<GanttChartProps> & { start?: readonly GanttTask[]; fails?: string }): ReactElement {
  const [tasks, setTasks] = useState(start);
  return (
    <GanttChart
      label="New Payroll System"
      tasks={tasks}
      timeZone={ZONE}
      onChange={async (changes) => {
        await wait(fails ? 900 : 300);
        if (fails) throw new Error(fails);
        setTasks((all) =>
          all.map((task) => {
            const change = changes.find((each) => each.task.id === task.id);
            return change ? { ...task, start: change.start, end: change.end } : task;
          }),
        );
      }}
      {...props}
    />
  );
}

const dayAfter = (by: number) => new Date(Date.parse(MONDAY) + by * 86_400_000);
const short = (by: number) =>
  dayAfter(by).toLocaleDateString("en-US", { day: "numeric", month: "long", timeZone: "UTC" });

/**
 * Drag a bar, or its end, and the tasks that wait for it move along while you hold it. The solid
 * part is done, the light part is still to come, the outline is the original plan.
 */
export const Overview = meta.story({
  render: () => <Project />,
  play: async ({ canvas }) => {
    const bank = await canvas.findByRole("button", { name: /^Bank File Format/ });
    bank.focus();
    // Two working days later with the keyboard: the test that waits for it moves along.
    await userEvent.keyboard(" {ArrowRight}{ArrowRight}");
    await userEvent.keyboard("{Enter}");
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: new RegExp(`^Test Bank Transfer, .*${short(9)} to`) }),
      ).toBeVisible(),
    );
    await settled();
  },
});

/** The tasks that decide the end date stand out, and a thin line shows how far the others can slip. */
export const CriticalPath = meta.story({
  name: "Critical Path",
  render: () => <Project defaultCriticalPath />,
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: /^First Real Pay Run.*on the critical path/ }),
      ).toBeVisible(),
    );
    await userEvent.click(canvas.getByRole("button", { name: /^Test Bank Transfer/ }));
    const details = await screen.findByRole("dialog");
    await waitFor(() => expect(within(details).getByText(/Can slip/)).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await settled();
  },
});

/** Moving without dragging: choose the days, and read what moves along before you agree. */
export const MoveTo = meta.story({
  name: "Move To",
  render: () => <Project />,
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole("button", { name: /^Set Up Pay Rules/ }));
    await userEvent.click(await screen.findByRole("button", { name: "Move To…" }));
    const form = await screen.findByRole("dialog", { name: "Move Set Up Pay Rules" });
    const ends = within(form).getByRole("textbox", { name: "Ends" });
    await userEvent.clear(ends);
    await userEvent.type(ends, `${dayAfter(10).toISOString().slice(0, 10)}{Tab}`);
    await waitFor(() => expect(within(form).getByText(/others move along/)).toBeVisible());
    await userEvent.click(within(form).getByRole("button", { name: /^Move/ }));
    await waitFor(() =>
      expect(
        canvas.getByRole("button", {
          name: new RegExp(`^Set Up Pay Rules, .*to \\w+, ${short(10)}`),
        }),
      ).toBeVisible(),
    );
    await settled();
  },
});

/** Your own rules forbid a day and say why, or only warn. */
export const Rules = meta.story({
  render: () => (
    <Project
      check={(task, days) => {
        if (task.id === "first" && days.end > dayAfter(25).toISOString().slice(0, 10))
          return "Salaries must be paid by the 25th day";
        if (task.id === "bank" && days.start > dayAfter(4).toISOString().slice(0, 10))
          return { warning: "The bank needs a week to answer" };
        return undefined;
      }}
    />
  ),
});

/** When saving fails, the bars glide back and the reason stays until you dismiss it. */
export const SavingFails = meta.story({
  name: "Saving Fails",
  render: () => <Project fails="The plan was locked by Nicole a minute ago." />,
  play: async ({ canvas }) => {
    const bank = await canvas.findByRole("button", { name: /^Bank File Format/ });
    bank.focus();
    await userEvent.keyboard(" {ArrowRight}{Enter}");
    await waitFor(() => expect(canvas.getByText(/locked by Nicole/)).toBeVisible(), {
      timeout: 3000,
    });
    await settled();
  },
});

const PARTS = [
  "Survey",
  "Permits",
  "Groundworks",
  "Steel Frame",
  "Roof",
  "Walls",
  "Electrics",
  "Cooling",
  "Racking",
  "Fire Safety",
  "Docks",
  "Handover",
];
/** Twelve buildings, one after another: 156 lines. */
const program: GanttTask[] = Array.from({ length: 12 }, (_, b) => {
  const at = (by: number) => dayAfter(by).toISOString().slice(0, 10);
  const from = b * 28 - 84;
  return [
    { id: `b${b}`, title: `Warehouse ${b + 1}` },
    ...PARTS.map((title, i): GanttTask => {
      const start = from + i * 14;
      return {
        id: `b${b}-${i}`,
        title,
        parent: `b${b}`,
        start: at(start),
        end: at(start + 11),
        progress: start + 11 < 0 ? 100 : start < 0 ? 40 : 0,
        after: i > 0 ? [`b${b}-${i - 1}`] : undefined,
        color: i % 3 === 0 ? "teal" : i % 3 === 1 ? "blue" : "purple",
      };
    }),
  ];
}).flat();

/** A year and a half of work. Only the lines in sight are drawn, so it stays quick. */
export const LongProgram = meta.story({
  name: "Long Program",
  render: () => (
    <Project start={program} label="Warehouse Program" defaultZoom="months" maxHeight={520} />
  ),
});

/** On a phone the plan is a list, and a tap opens the same details. */
export const OnPhone = meta.story({
  name: "On a Phone",
  render: () => (
    <div className="max-w-[360px]">
      <Project />
    </div>
  ),
});
