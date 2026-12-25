import { Copy, PencilSimple, Trash } from "@phosphor-icons/react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
  Icon,
  MenuItem,
  MenuSeparator,
} from "@vera-ui/react";
import { expect, fireEvent, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Overlays/Context Menu",
  component: ContextMenuContent,
});

export const Default = meta.story({
  render: () => (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-36 w-80 items-center justify-center rounded-container border border-border-strong-01 border-dashed bg-layer-01 type-body-compact-01 text-text-secondary">
        Right-click or long-press shipment 4471
      </ContextMenuTrigger>
      <ContextMenuContent>
        <MenuItem icon={<Icon icon={PencilSimple} />} shortcut={["e"]}>
          Edit Shipment
        </MenuItem>
        <MenuItem icon={<Icon icon={Copy} />} shortcut={["mod", "d"]}>
          Duplicate
        </MenuItem>
        <MenuSeparator />
        <MenuItem icon={<Icon icon={Trash} />} tone="danger">
          Cancel Shipment
        </MenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  play: async ({ canvas }) => {
    fireEvent.contextMenu(canvas.getByText(/Right-click/), { clientX: 120, clientY: 60 });
    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: /Edit Shipment/ })).toBeVisible(),
    );
  },
});
