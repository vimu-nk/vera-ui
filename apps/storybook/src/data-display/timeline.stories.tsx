import {
  ClipboardText,
  CreditCard,
  Handshake,
  Package,
  Truck,
  Wrench,
} from "@phosphor-icons/react";
import { Button, Icon, Timeline, type TimelineItem } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { ago, ahead } from "./data";

const order: TimelineItem[] = [
  { id: "1", title: "Order Placed", date: ago(9), due: ago(9), icon: ClipboardText },
  {
    id: "2",
    title: "Payment Received",
    description: "Bank transfer from Lansdowne Traders.",
    date: ago(6),
    due: ago(8),
    icon: CreditCard,
  },
  { id: "3", title: "Packed", date: ago(3, 2), due: ago(4, 6), icon: Package },
  {
    id: "4",
    title: "Handed to Driver",
    description: "Waiting for a van to come back from service.",
    due: ago(1, 3),
    icon: Truck,
  },
  { id: "5", title: "Delivered", due: ahead(2), icon: Handshake },
];

const meta = preview.meta({
  title: "Data Display/Timeline",
  component: Timeline,
  parameters: { layout: "padded" },
  args: { items: order, label: "Order 2087" },
});

/** Solid for what happened, dashed for what is planned, and late steps say how late. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("1 day late").length).toBeGreaterThan(0);
    await expect(canvas.getByText("Now")).toBeInTheDocument();
  },
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
});

const service: TimelineItem[] = [
  { id: "1", title: "Checked In", date: ago(0, 5) },
  { id: "2", title: "Inspection", date: ago(0, 4) },
  { id: "3", title: "Brake Repair", status: "current", due: ago(0, 1) },
  { id: "4", title: "Road Test", due: ahead(0, 2) },
  { id: "5", title: "Ready to Collect", due: ahead(0, 4) },
];
/** Four to six steps can run across the page. On a phone it turns vertical by itself. */
export const Horizontal = meta.story({
  args: { items: service, orientation: "horizontal", label: "Vehicle Service" },
});

export const NewestFirst = meta.story({
  args: {
    order: "newest-first",
    precision: "day",
    label: "Employment History",
    items: [
      { id: "1", title: "Joined as Payroll Assistant", date: new Date("2019-03-14") },
      { id: "2", title: "Finished Tax Course", date: new Date("2021-08-02") },
      { id: "3", title: "Promoted to Payroll Manager", date: new Date("2022-11-01") },
      { id: "4", title: "Long Service Award", due: ahead(80) },
    ],
  },
});

export const FailedAndSkipped = meta.story({
  args: {
    label: "Vehicle Test",
    items: [
      { id: "1", title: "Booked", date: ago(3) },
      {
        id: "2",
        title: "Emissions Test",
        status: "failed",
        date: ago(1),
        description: "Reading was over the limit.",
        children: (
          <Button size="sm" variant="secondary" startIcon={<Icon icon={Wrench} />}>
            Book a Repair
          </Button>
        ),
      },
      {
        id: "3",
        title: "Road Test",
        status: "skipped",
        description: "Not needed until the emissions test passes.",
      },
      { id: "4", title: "New Certificate", due: ahead(12) },
    ],
  },
});
