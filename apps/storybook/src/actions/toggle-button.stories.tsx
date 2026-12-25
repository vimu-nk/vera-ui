import { MapTrifold, PushPin, TextB, TextItalic, TextUnderline } from "@phosphor-icons/react";
import { ToggleButton, Toolbar, ToolbarGroup } from "@vera-ui/react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Actions/Toggle Button",
  component: ToggleButton,
  args: { children: "Show Map", icon: MapTrifold, onPressedChange: fn() },
  argTypes: {
    variant: { control: "inline-radio", options: ["secondary", "ghost"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    icon: { control: false },
  },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const toggle = canvas.getByRole("button", { name: "Show Map" });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(args.onPressedChange).toHaveBeenCalled();
  },
});

export const IconOnly = meta.story({
  name: "Icon only",
  render: () => (
    <div className="flex items-center gap-2">
      <ToggleButton icon={PushPin} iconOnly defaultPressed>
        Pin Column
      </ToggleButton>
      <ToggleButton icon={PushPin} iconOnly variant="ghost">
        Pin Row
      </ToggleButton>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Pin Column" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  },
});

export const InAToolbar = meta.story({
  name: "In a toolbar",
  render: () => (
    <Toolbar aria-label="Text Formatting" framed>
      <ToolbarGroup>
        <ToggleButton icon={TextB} iconOnly variant="ghost" shortcut={["mod", "b"]}>
          Bold
        </ToggleButton>
        <ToggleButton icon={TextItalic} iconOnly variant="ghost" shortcut={["mod", "i"]}>
          Italic
        </ToggleButton>
        <ToggleButton icon={TextUnderline} iconOnly variant="ghost" shortcut={["mod", "u"]}>
          Underline
        </ToggleButton>
      </ToolbarGroup>
    </Toolbar>
  ),
});
