import { Archive, Trash } from "@phosphor-icons/react";
import { ConfirmPopover, IconButton } from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

function Rows() {
  const [rows, setRows] = useState([
    "Bay 1 · Light vehicles",
    "Bay 2 · Light vehicles",
    "Bay 3 · Lift",
  ]);
  return (
    <ul className="w-80 divide-y divide-border-subtle-01 rounded-container border border-border-subtle-01 bg-layer-01">
      {rows.map((row) => (
        <li
          key={row}
          className="flex items-center justify-between py-1 ps-3 pe-1 type-body-compact-01"
        >
          {row}
          <ConfirmPopover
            title="Remove This Bay?"
            description="Bookings already made stay as they are."
            confirmLabel="Remove"
            onConfirm={() => setRows((list) => list.filter((r) => r !== row))}
          >
            <IconButton
              icon={Trash}
              label={`Remove ${row.split(" ·")[0]}`}
              size="sm"
              variant="danger-quiet"
            />
          </ConfirmPopover>
        </li>
      ))}
    </ul>
  );
}

const meta = preview.meta({
  title: "Overlays/Confirm Popover",
  component: ConfirmPopover,
});

export const Default = meta.story({
  render: () => <Rows />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Remove Bay 2" }));
    const ask = await screen.findByRole("alertdialog", { name: "Remove This Bay?" });
    await waitFor(() => expect(ask).toBeVisible());
    // Focus starts on Cancel, so a stray Enter never removes anything.
    await waitFor(() => expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus());
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    await waitFor(() => expect(canvas.queryByText("Bay 2 · Light vehicles")).toBeNull());
  },
});

export const Slow = meta.story({
  name: "Waits for the server",
  render: () => (
    <ConfirmPopover
      title="Archive Report?"
      confirmLabel="Archive"
      tone="default"
      onConfirm={() => new Promise((resolve) => setTimeout(resolve, 1200))}
    >
      <IconButton icon={Archive} label="Archive Report" variant="secondary" />
    </ConfirmPopover>
  ),
});
