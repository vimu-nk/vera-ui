import { Bell, ChatCircle, Envelope } from "@phosphor-icons/react";
import { Badge, IconButton } from "@vera-ui/react";
import { expect, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Badge",
  component: Badge,
  args: { count: 12, label: "unread messages" },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("12 unread messages")).toBeInTheDocument();
  },
});

export const Tones = meta.story({
  render: () => (
    <div className="flex items-center gap-3">
      <Badge count={4} />
      <Badge count={18} tone="emphasis" />
      <Badge count={3} tone="danger" label="overdue invoices" />
      <Badge count={240} label="pending approvals" />
    </div>
  ),
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByText("99+")).toBeVisible());
  },
});

export const OnAnIcon = meta.story({
  name: "On an Icon Button",
  render: () => (
    <div className="flex items-center gap-6">
      <Badge count={5} tone="danger" label="new notifications">
        <IconButton icon={Bell} label="Notifications" />
      </Badge>
      <Badge count={128} tone="danger" label="unread emails">
        <IconButton icon={Envelope} label="Inbox" />
      </Badge>
      <Badge dot label="New messages">
        <IconButton icon={ChatCircle} label="Messages" />
      </Badge>
    </div>
  ),
});

export const InNav = meta.story({
  name: "In a Nav Item",
  render: () => (
    <div className="flex w-56 flex-col gap-1">
      {[
        ["Approvals", 7],
        ["Pay Stubs", 0],
        ["Bay Bookings", 23],
      ].map(([label, count]) => (
        <a
          key={label}
          href="#nav"
          className="flex items-center justify-between rounded-control px-3 py-1.5 type-body-compact-01 text-text-primary no-underline hover:bg-layer-01-hover"
        >
          {label}
          <Badge count={count as number} />
        </a>
      ))}
    </div>
  ),
});
