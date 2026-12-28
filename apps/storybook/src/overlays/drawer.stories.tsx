import {
  BottomSheet,
  BottomSheetContent,
  Button,
  Checkbox,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
  Lozenge,
} from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";

const meta = preview.meta({
  title: "Overlays/Drawer",
  component: DrawerContent,
  parameters: { layout: "fullscreen" },
});

const shipments = [
  { id: "4469", route: "New York → Albany", status: "Delivered", driver: "Samuel Kingsley" },
  { id: "4470", route: "New York → Baltimore", status: "In Transit", driver: "Diana Foster" },
  { id: "4471", route: "Albany → Portland", status: "Delayed", driver: "Roger Bennett" },
  { id: "4472", route: "Baltimore → Atlantic City", status: "In Transit", driver: "Isabel Shaw" },
] as const;

const tone = { Delivered: "success", "In Transit": "info", Delayed: "warning" } as const;

function ShipmentList() {
  const [index, setIndex] = useState<number | null>(null);
  const shipment = index === null ? null : shipments[index];
  return (
    <div className="p-6">
      <ul className="w-full max-w-xl divide-y divide-border-subtle-01 rounded-container border border-border-subtle-01 bg-layer-01">
        {shipments.map((s, i) => (
          <li key={s.id} className="flex items-center gap-3 px-3 py-2 type-body-compact-01">
            <button
              type="button"
              className="cursor-pointer text-link-text hover:underline"
              onClick={() => setIndex(i)}
            >
              Shipment {s.id}
            </button>
            <span className="flex-1 text-text-secondary">{s.route}</span>
            <Lozenge tone={tone[s.status]}>{s.status}</Lozenge>
          </li>
        ))}
      </ul>
      <Drawer open={shipment !== null} onOpenChange={(open) => !open && setIndex(null)}>
        {shipment && index !== null && (
          <DrawerContent
            title={`Shipment ${shipment.id}`}
            description={shipment.route}
            position={`${index + 1} of ${shipments.length}`}
            onPrevious={index > 0 ? () => setIndex(index - 1) : undefined}
            onNext={index < shipments.length - 1 ? () => setIndex(index + 1) : undefined}
            resizable
            footer={
              <>
                <DrawerClose render={<Button variant="secondary" />}>Close</DrawerClose>
                <Button>Contact Driver</Button>
              </>
            }
          >
            <dl className="grid grid-cols-[8rem_1fr] gap-y-3 type-body-compact-01">
              <dt className="text-text-secondary">Status</dt>
              <dd>
                <Lozenge tone={tone[shipment.status]}>{shipment.status}</Lozenge>
              </dd>
              <dt className="text-text-secondary">Driver</dt>
              <dd className="text-text-primary">{shipment.driver}</dd>
              <dt className="text-text-secondary">Route</dt>
              <dd className="text-text-primary">{shipment.route}</dd>
            </dl>
          </DrawerContent>
        )}
      </Drawer>
    </div>
  );
}

export const RecordStepping = meta.story({
  name: "Record details with Previous and Next",
  render: () => <ShipmentList />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Shipment 4470" }));
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Shipment 4470" })).toBeVisible(),
    );
    await expect(screen.getByText("2 of 4")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Shipment 4471" })).toBeVisible(),
    );
    await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}");
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Shipment 4470" })).toBeVisible(),
    );
    // Stepping to the end keeps focus in the drawer, so the shortcut still goes back.
    const next = screen.getByRole("button", { name: "Next" });
    await userEvent.click(next);
    await userEvent.click(next);
    await expect(screen.getByText("4 of 4")).toBeVisible();
    await expect(next).toHaveFocus();
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Alt>}{ArrowUp}{ArrowUp}{/Alt}");
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Shipment 4470" })).toBeVisible(),
    );
    await expect(screen.getByRole("separator", { name: "Resize Panel" })).toHaveAttribute(
      "aria-valuenow",
      "512",
    );
    // Let the slide finish before the accessibility check measures contrast.
    await Promise.all(
      screen
        .getByRole("dialog")
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished),
    );
  },
});

export const Filters = meta.story({
  name: "Filters from the left, non-modal",
  render: () => (
    <div className="flex h-96 items-start justify-end p-6">
      <Drawer side="left" modal={false}>
        <DrawerTrigger render={<Button variant="secondary" />}>Filters</DrawerTrigger>
        <DrawerContent title="Filters" size="sm">
          <div className="flex flex-col gap-2">
            <Checkbox label="In Transit" defaultChecked />
            <Checkbox label="Delayed" defaultChecked />
            <Checkbox label="Delivered" />
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Filters" })).toBeVisible());
    await settled();
  },
});

/** An upload that closing would cut off: Escape and the buttons wait until it is done. */
export const Locked = meta.story({
  name: "Locked while something runs",
  render: () => (
    <div className="flex h-96 items-center justify-center">
      <Drawer locked>
        <DrawerTrigger render={<Button variant="secondary" />}>Import Drivers</DrawerTrigger>
        <DrawerContent title="Import Drivers">Row 40 of 120.</DrawerContent>
      </Drawer>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Import Drivers" }));
    const drawer = await screen.findByRole("dialog", { name: "Import Drivers" });
    await waitFor(() => expect(drawer).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await settled();
    await expect(drawer).toBeVisible();
  },
});

export const Sheet = meta.story({
  name: "Bottom Sheet",
  render: () => (
    <div className="flex h-96 items-center justify-center">
      <BottomSheet snapPoints={[0.5, 1]}>
        <DrawerTrigger render={<Button />}>Assign Driver</DrawerTrigger>
        <BottomSheetContent
          title="Assign Driver"
          description="Drivers on shift near New York Depot."
          footer={<DrawerClose render={<Button />}>Done</DrawerClose>}
        >
          <ul className="flex flex-col divide-y divide-border-subtle-01">
            {["Samuel Kingsley", "Diana Foster", "Roger Bennett", "Isabel Shaw", "Neil Parker"].map(
              (name) => (
                <li key={name} className="py-3 type-body-compact-01 text-text-primary">
                  {name}
                </li>
              ),
            )}
          </ul>
        </BottomSheetContent>
      </BottomSheet>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Assign Driver" }));
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Assign Driver" })).toBeVisible(),
    );
  },
});
