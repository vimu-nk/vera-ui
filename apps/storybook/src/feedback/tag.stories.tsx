import { Moon } from "@phosphor-icons/react";
import { Tag, type TagColor, tagColorFor } from "@vera-ui/react";
import { useState } from "react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Tag",
  component: Tag,
  args: { children: "Finance", color: "blue" },
});

export const Default = meta.story({});

const colors: TagColor[] = [
  "gray",
  "blue",
  "teal",
  "green",
  "lime",
  "yellow",
  "orange",
  "red",
  "magenta",
  "purple",
];

export const Colors = meta.story({
  render: () => (
    <div className="flex max-w-lg flex-wrap gap-2">
      {colors.map((color) => (
        <Tag key={color} color={color}>
          {color[0]?.toUpperCase() + color.slice(1)}
        </Tag>
      ))}
    </div>
  ),
});

export const Steady = meta.story({
  name: "Steady Color From the Text",
  render: () => (
    <div className="flex flex-wrap gap-2">
      {["Finance", "Night Shift", "Grade 10", "Warehouse", "Remote", "Payroll"].map((t) => (
        <Tag key={t} color={tagColorFor(t)}>
          {t}
        </Tag>
      ))}
    </div>
  ),
});

export const Removable = meta.story({
  args: { onRemove: fn(), icon: Moon, children: "Night Shift", color: "purple" },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Remove Night Shift" }));
    await expect(args.onRemove).toHaveBeenCalled();
  },
});

export const Filters = meta.story({
  name: "As Filters",
  render: () => {
    const [on, setOn] = useState<string[]>(["Full Time"]);
    const toggle = (t: string) =>
      setOn((list) => (list.includes(t) ? list.filter((x) => x !== t) : [...list, t]));
    return (
      <div className="flex gap-2">
        {["Full Time", "Part Time", "Contract"].map((t) => (
          <Tag key={t} color="gray" selected={on.includes(t)} onClick={() => toggle(t)}>
            {t}
          </Tag>
        ))}
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const partTime = canvas.getByRole("button", { name: "Part Time" });
    await expect(partTime).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(partTime);
    await expect(partTime).toHaveAttribute("aria-pressed", "true");
  },
});
