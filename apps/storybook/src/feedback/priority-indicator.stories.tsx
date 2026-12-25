import { type Priority, PriorityIndicator } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Priority Indicator",
  component: PriorityIndicator,
  args: { priority: "high" },
});

export const Default = meta.story({});

const levels: Priority[] = ["critical", "high", "medium", "low"];

export const AllLevels = meta.story({
  name: "All Levels",
  render: () => (
    <div className="flex flex-col gap-2">
      {levels.map((p) => (
        <PriorityIndicator key={p} priority={p} />
      ))}
    </div>
  ),
});

export const BarsOnly = meta.story({
  name: "Bars Only, in a Table",
  render: () => (
    <table className="type-body-compact-01">
      <tbody>
        {[
          ["Replace brake pads · NB-4471", "critical"],
          ["Update tax codes", "medium"],
          ["Rename Grade 9B", "low"],
        ].map(([task, p]) => (
          <tr key={task} className="border-b border-border-subtle-01">
            <td className="py-2 pr-6">
              <PriorityIndicator priority={p as Priority} showLabel={false} />
            </td>
            <td className="py-2">{task}</td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "Priority: Critical" })).toBeVisible();
  },
});
