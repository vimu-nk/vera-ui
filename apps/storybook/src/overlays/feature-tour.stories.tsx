import { Funnel, Plus } from "@phosphor-icons/react";
import { Beacon, Button, FeatureTour, Icon, SearchInput } from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const steps = [
  {
    target: '[data-tour="search"]',
    title: "Find Any Shipment",
    body: "Search by shipment number, driver or depot. Press / to jump here from anywhere.",
  },
  {
    target: '[data-tour="filters"]',
    title: "Filter by Depot",
    body: "Narrow the list to the depots you look after. Your choice is remembered.",
  },
  {
    target: '[data-tour="new"]',
    title: "Book in Seconds",
    body: "New Shipment now fills in the driver and vehicle from your last booking.",
    side: "left" as const,
  },
];

// Stories never remember "seen", so the tour can be replayed.
const forgetful = { isSeen: () => false, markSeen: () => {} };

function Page() {
  const [open, setOpen] = useState(false);
  const [beacon, setBeacon] = useState(true);
  return (
    <div className="flex w-[44rem] max-w-full flex-col gap-6 p-6">
      <div className="flex items-center gap-2">
        <div data-tour="search" className="flex-1">
          <SearchInput aria-label="Search Shipments" placeholder="Search shipments" />
        </div>
        <Button data-tour="filters" variant="secondary" startIcon={<Icon icon={Funnel} />}>
          Filters
        </Button>
        <span className="relative">
          <Button data-tour="new" startIcon={<Icon icon={Plus} />}>
            New Shipment
          </Button>
          {beacon && (
            <Beacon
              label="New: Faster Booking"
              className="absolute -top-1.5 -end-1.5"
              onClick={() => {
                setBeacon(false);
                setOpen(true);
              }}
            />
          )}
        </span>
      </div>
      <Button variant="ghost" className="self-start" onClick={() => setOpen(true)}>
        Take the Tour
      </Button>
      <FeatureTour
        id="shipments-2027"
        steps={steps}
        open={open}
        onOpenChange={setOpen}
        store={forgetful}
      />
    </div>
  );
}

const meta = preview.meta({
  title: "Overlays/Feature Tour",
  component: FeatureTour,
  parameters: { layout: "fullscreen" },
});

export const Default = meta.story({
  render: () => <Page />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Take the Tour" }));
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Find Any Shipment" })).toBeVisible(),
    );
    await expect(screen.getByText("1 of 3")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Filter by Depot" })).toBeVisible(),
    );
  },
});

export const BeaconOnly = meta.story({
  name: "Beacon",
  render: () => <Page />,
});
