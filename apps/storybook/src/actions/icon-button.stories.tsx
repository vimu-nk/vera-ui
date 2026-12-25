import { DownloadSimple, PencilSimple, PushPin, Trash } from "@phosphor-icons/react";
import { CloseButton, IconButton } from "@vera-ui/react";
import { expect, fn, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Actions/Icon Button",
  component: IconButton,
  args: { icon: PencilSimple, label: "Edit Row", onClick: fn() },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["ghost", "secondary", "subtle", "primary", "danger", "danger-quiet"],
    },
    size: { control: "inline-radio", options: ["sm", "md", "lg", "xl"] },
    icon: { control: false },
  },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole("button", { name: "Edit Row" });
    // Keyboard focus shows the label as a tooltip.
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await waitFor(() => expect(screen.getByText("Edit Row")).toBeVisible());
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

export const Variants = meta.story({
  render: (args) => (
    <div className="flex items-center gap-2">
      <IconButton {...args} />
      <IconButton {...args} variant="secondary" icon={DownloadSimple} label="Download Pay Stub" />
      <IconButton {...args} variant="subtle" icon={PushPin} label="Pin Column" />
      <IconButton {...args} variant="primary" icon={DownloadSimple} label="Export Report" />
      <IconButton {...args} variant="danger" icon={Trash} label="Delete Student" />
      <IconButton {...args} variant="danger-quiet" icon={Trash} label="Remove Row" />
    </div>
  ),
});

export const Sizes = meta.story({
  render: (args) => (
    <div className="flex items-center gap-2">
      <IconButton {...args} size="sm" />
      <IconButton {...args} size="md" />
      <IconButton {...args} size="lg" />
      <IconButton {...args} size="xl" />
    </div>
  ),
});

export const WithShortcut = meta.story({
  name: "With a shortcut",
  args: { label: "Edit Row", shortcut: ["mod", "e"] },
  play: async ({ userEvent }) => {
    await userEvent.tab();
    await waitFor(() => expect(screen.getByText("Edit Row")).toBeVisible());
  },
});

export const Close = meta.story({
  name: "Close Button",
  render: () => (
    <div className="flex w-80 items-center justify-between rounded-container border border-border-subtle-01 bg-layer-01 py-2 ps-4 pe-2">
      <span className="type-heading-compact-01">Vehicle Details</span>
      <CloseButton label="Close Details" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Close Details" })).toBeVisible();
  },
});
