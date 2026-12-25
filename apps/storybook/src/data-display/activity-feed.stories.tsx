import { ActivityFeed, type ActivityItem, ChangeList, Link } from "@vera-ui/react";
import { useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { ago, faces } from "./data";

const nicole = { name: "Nicole Parker", image: faces.nicole };
const roger = { name: "Roger Bennett", image: faces.roger };
const diana = { name: "Diana Foster", image: faces.diana };

const items: ActivityItem[] = [
  {
    id: "1",
    actor: nicole,
    action: "approved",
    target: <Link href="#inv">INV-2087</Link>,
    date: ago(0, 0, 4),
  },
  {
    id: "2",
    actor: diana,
    action: "changed",
    target: <Link href="#inv">INV-2087</Link>,
    date: ago(0, 0, 38),
    children: (
      <ChangeList
        changes={[
          { label: "Due Date", before: "December 20, 2026", after: "December 27, 2026" },
          { label: "Discount", before: null, after: "5%" },
        ]}
      />
    ),
  },
  {
    id: "3",
    actor: { name: "Payment Reminder" },
    automatic: true,
    action: "was sent to Lansdowne Traders",
    date: ago(0, 1),
  },
  ...[1, 2, 3, 4, 5].map((n) => ({
    id: `file-${n}`,
    actor: roger,
    action: "added",
    target: <Link href={`#photo-${n}`}>Delivery Photo {n}</Link>,
    kind: "photo",
    date: ago(1, 1, n),
  })),
  { id: "9", actor: diana, action: "created this invoice", date: ago(4) },
];

const meta = preview.meta({
  title: "Data Display/Activity Feed",
  component: ActivityFeed,
  parameters: { layout: "padded" },
  args: { items, label: "Invoice 2087 Activity", lastSeen: ago(0, 0, 50) },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
});

/**
 * A line marks where this person stopped last time. Five photos from one person fold into one
 * row, and the switch hides what the system did by itself.
 */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/2 New Since Your Last Visit/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /4 more/ }));
    await waitFor(() => expect(canvas.getByText("Delivery Photo 5")).toBeVisible());
    await userEvent.click(canvas.getByRole("switch", { name: "Automatic Events" }));
    await expect(canvas.queryByText("Payment Reminder")).toBeNull();
    await userEvent.click(canvas.getByRole("switch", { name: "Automatic Events" }));
  },
});

function Paged() {
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(false);
  return (
    <ActivityFeed
      label="Invoice 2087 Activity"
      items={more ? items : items.slice(0, 3)}
      loadingMore={loading}
      onLoadMore={
        more
          ? undefined
          : () => {
              setLoading(true);
              setTimeout(() => {
                setMore(true);
                setLoading(false);
              }, 700);
            }
      }
    />
  );
}
export const LoadOlder = meta.story({ render: () => <Paged /> });

export const Empty = meta.story({ args: { items: [] } });
