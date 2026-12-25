import { Info } from "@phosphor-icons/react";
import { Button, IconButton, Tooltip } from "@vera-ui/react";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Overlays/Tooltip",
  component: Tooltip,
  args: { content: "Sends pay stubs to 248 employees", children: <Button>Run Payroll</Button> },
  argTypes: { children: { control: false } },
});

export const Default = meta.story({
  play: async ({ userEvent }) => {
    await userEvent.tab();
    await waitFor(() => expect(screen.getByText("Sends pay stubs to 248 employees")).toBeVisible());
  },
});

export const WithShortcut = meta.story({
  name: "With a shortcut",
  args: {
    content: "Search",
    shortcut: ["mod", "k"],
    children: <Button variant="secondary">Search</Button>,
  },
});

export const Sides = meta.story({
  render: () => (
    <div className="grid grid-cols-2 gap-6 p-12">
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <Tooltip key={side} content={`Shown on the ${side}`} side={side}>
          <Button variant="secondary">{side[0]?.toUpperCase() + side.slice(1)}</Button>
        </Tooltip>
      ))}
    </div>
  ),
});

export const OnIconButtons = meta.story({
  name: "On icon buttons",
  render: () => (
    <div className="flex items-center gap-1">
      <IconButton icon={Info} label="About This Report" />
      <span className="type-helper-01 text-text-secondary">
        Icon buttons always show their label as a tooltip.
      </span>
    </div>
  ),
});
