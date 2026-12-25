import {
  ArrowClockwise,
  ArrowCounterClockwise,
  Copy,
  DownloadSimple,
  Funnel,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  Printer,
  ShareNetwork,
  SortAscending,
  Trash,
} from "@phosphor-icons/react";
import {
  Icon,
  Toolbar,
  type ToolbarAction,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from "@vera-ui/react";
import { expect, fn, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const onPrint = fn();

const actions: ToolbarAction[] = [
  {
    id: "undo",
    label: "Undo",
    icon: ArrowCounterClockwise,
    shortcut: ["mod", "z"],
    group: "history",
  },
  {
    id: "redo",
    label: "Redo",
    icon: ArrowClockwise,
    shortcut: ["mod", "shift", "z"],
    group: "history",
  },
  { id: "filter", label: "Filter", icon: Funnel, showLabel: true, group: "view" },
  { id: "sort", label: "Sort", icon: SortAscending, showLabel: true, group: "view" },
  { id: "zoom-in", label: "Zoom In", icon: MagnifyingGlassPlus, group: "zoom" },
  { id: "zoom-out", label: "Zoom Out", icon: MagnifyingGlassMinus, group: "zoom" },
  { id: "copy", label: "Copy Link", icon: Copy, group: "share" },
  { id: "share", label: "Share", icon: ShareNetwork, group: "share" },
  { id: "download", label: "Download", icon: DownloadSimple, group: "share" },
  {
    id: "print",
    label: "Print",
    icon: Printer,
    shortcut: ["mod", "p"],
    group: "share",
    onClick: onPrint,
  },
  { id: "delete", label: "Delete Report", icon: Trash, tone: "danger", group: "danger" },
];

const meta = preview.meta({
  title: "Actions/Toolbar",
  component: Toolbar,
  args: { "aria-label": "Report Tools", actions, framed: true },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  parameters: { layout: "padded" },
});

export const Wide = meta.story({
  name: "Everything fits",
  render: (args) => (
    <div className="w-[720px]">
      <Toolbar {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("toolbar", { name: "Report Tools" })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "More Actions" })).toBeNull();
  },
});

export const Narrow = meta.story({
  name: "Overflow into More",
  render: (args) => (
    <div className="w-[320px]">
      <Toolbar {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const more = await canvas.findByRole("button", { name: "More Actions" });
    await userEvent.click(more);
    await userEvent.click(await screen.findByRole("menuitem", { name: /Print/ }));
    await expect(onPrint).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});

export const Resizable = meta.story({
  name: "Drag to resize",
  render: (args) => (
    <div className="w-[560px] min-w-24 max-w-full resize-x overflow-hidden p-1">
      <Toolbar {...args} />
      <p className="mt-2 type-helper-01 text-text-secondary">
        Drag the bottom-right corner: actions fold into More as space runs out.
      </p>
    </div>
  ),
});

export const Keyboard = meta.story({
  render: (args) => (
    <div className="w-[720px]">
      <Toolbar {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Undo" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("button", { name: "Redo" })).toHaveFocus();
  },
});

export const Composed = meta.story({
  name: "Built by hand",
  render: () => (
    <Toolbar aria-label="Map Tools" framed>
      <ToolbarGroup>
        <ToolbarButton iconOnly tooltip="Zoom In" shortcut={["+"]}>
          <Icon icon={MagnifyingGlassPlus} />
        </ToolbarButton>
        <ToolbarButton iconOnly tooltip="Zoom Out" shortcut={["-"]}>
          <Icon icon={MagnifyingGlassMinus} />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton startIcon={<Icon icon={Funnel} />}>Filter Vehicles</ToolbarButton>
    </Toolbar>
  ),
});
