import {
  Bell,
  Buildings,
  ChartLineUp,
  GraduationCap,
  MagnifyingGlass,
  Money,
  Truck,
  UsersThree,
} from "@phosphor-icons/react";
import { Icon, type IconWeight } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Foundations/Icons",
  component: Icon,
  args: { icon: UsersThree, size: "lg", weight: "regular" },
  argTypes: {
    icon: { control: false },
    weight: {
      control: "inline-radio",
      options: ["thin", "light", "regular", "bold", "fill", "duotone"],
    },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
  },
});

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    // Decorative by default: hidden from screen readers.
    await expect(canvasElement.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  },
});

export const Labeled = meta.story({
  args: { icon: Bell, label: "3 new alerts" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "3 new alerts" })).toBeVisible();
  },
});

const weights: IconWeight[] = ["thin", "light", "regular", "bold", "fill", "duotone"];
const icons = [
  UsersThree,
  Money,
  GraduationCap,
  Buildings,
  Truck,
  ChartLineUp,
  MagnifyingGlass,
  Bell,
];

export const Weights = meta.story({
  name: "All six weights",
  render: () => (
    <div className="grid gap-3 text-text-primary">
      {weights.map((weight) => (
        <div key={weight} className="flex items-center gap-5">
          <code className="w-20 type-code-01 text-text-secondary">{weight}</code>
          {icons.map((icon, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static list
            <Icon key={i} icon={icon} size="lg" weight={weight} />
          ))}
        </div>
      ))}
    </div>
  ),
});

export const Sizes = meta.story({
  render: () => (
    <div className="flex items-end gap-5 text-text-primary">
      {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <Icon icon={Buildings} size={size} />
          <code className="type-code-01 text-text-secondary">{size}</code>
        </div>
      ))}
    </div>
  ),
});
