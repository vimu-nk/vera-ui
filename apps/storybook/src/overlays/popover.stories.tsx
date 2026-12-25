import { Funnel } from "@phosphor-icons/react";
import {
  Button,
  Checkbox,
  Icon,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@vera-ui/react";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Overlays/Popover",
  component: PopoverContent,
});

export const Filter = meta.story({
  name: "Filter with footer",
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" startIcon={<Icon icon={Funnel} />} />}>
        Filters
      </PopoverTrigger>
      <PopoverContent
        title="Filter Shipments"
        footer={
          <>
            <PopoverClose render={<Button variant="ghost" size="sm" />}>Reset</PopoverClose>
            <PopoverClose render={<Button size="sm" />}>Apply</PopoverClose>
          </>
        }
      >
        <div className="flex flex-col gap-2">
          <Checkbox label="In Transit" defaultChecked />
          <Checkbox label="Delayed" defaultChecked />
          <Checkbox label="Delivered" />
          <Checkbox label="Returned" />
        </div>
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
    const dialog = await screen.findByRole("dialog", { name: "Filter Shipments" });
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(screen.getByRole("checkbox", { name: "Delayed" })).toBeChecked();
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});

export const Details = meta.story({
  name: "Plain content",
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost" />}>Who Approved This?</PopoverTrigger>
      <PopoverContent width="sm" side="top" aria-label="Approval">
        <p className="type-body-compact-01 text-text-primary">
          Approved by Nadine Parker on December 18, 2026 at 4:12 PM, after a second check by
          Finance.
        </p>
      </PopoverContent>
    </Popover>
  ),
});
