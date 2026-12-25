import {
  Button,
  NotificationPanel,
  type NotificationPanelProps,
  Page,
  PageHeader,
  SidePanels,
  SidePanelsProvider,
  useSidePanels,
} from "@vera-ui/react";
import type { ReactElement } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { StoryRouter } from "../navigation/router";
import { invoices, notifications, useNotifications, usePanels } from "./data";
import { Rows } from "./views";

const meta = preview.meta({
  title: "Layout/Side Panel and Notifications",
  component: NotificationPanel,
  parameters: { layout: "padded" },
  args: { items: notifications, onReadChange: () => {} },
});

const settled = () =>
  waitFor(() =>
    expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
  );

function Panel(props: Partial<NotificationPanelProps>): ReactElement {
  const state = useNotifications();
  return (
    <StoryRouter start="home">
      {() => (
        <div className="mx-auto max-w-md overflow-hidden rounded-container border border-border-subtle-01 bg-layer-01">
          <NotificationPanel {...state} settingsHref="alerts" {...props} />
        </div>
      )}
    </StoryRouter>
  );
}

/** By day. People approve or decline a request without leaving the page they are on. */
export const Notifications = meta.story({
  render: () => <Panel onLoadMore={() => {}} />,
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Approve" }));
    const outcome = await screen.findByText("Approved");
    await settled();
    await expect(outcome).toBeVisible();
    await expect(screen.queryByRole("button", { name: "Decline" })).toBeNull();
    await settled();
  },
});

/** Everything about one record becomes a single entry with its latest news. */
export const ByRecord = meta.story({
  render: () => <Panel defaultGrouping="record" />,
  play: async () => {
    const more = screen.getByRole("button", { name: "2 Earlier Updates" });
    await userEvent.click(more);
    await settled();
    await expect(screen.getByText(/changed the due date of Invoice 2087/)).toBeVisible();
    await settled();
  },
});

/** Read under Unread, an entry stays until people come back, so nothing jumps away. */
export const Unread = meta.story({
  render: () => <Panel />,
  play: async () => {
    await userEvent.click(screen.getByRole("radio", { name: /Unread/ }));
    await expect(screen.getAllByRole("link")).toHaveLength(3);
    await userEvent.click(screen.getByRole("link", { name: /Vehicle GFH-4070/ }));
    await expect(screen.getAllByRole("link")).toHaveLength(3);
    await userEvent.click(screen.getByRole("radio", { name: "All" }));
    await userEvent.click(screen.getByRole("radio", { name: /Unread/ }));
    await expect(screen.getAllByRole("link")).toHaveLength(2);
    await settled();
  },
});

/** Muting one kind takes it away. */
export const Mute = meta.story({
  render: () => <Panel />,
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: /Options for Vehicle GFH-4070/ }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Mute Vehicle Alerts" }));
    await waitFor(() => expect(screen.queryByText(/GFH-4070 is due/)).toBeNull());
    await settled();
  },
});

/** Nothing left. */
export const AllCaughtUp = meta.story({ render: () => <Panel items={[]} /> });

function Beside(): ReactElement {
  const controls = useSidePanels();
  const panels = usePanels();
  return (
    <div className="flex h-[40rem] overflow-hidden border border-border-subtle-01 bg-background">
      <div className="min-w-0 flex-1 overflow-y-auto">
        <Page
          header={
            <PageHeader
              title="Invoice 2087"
              actions={[{ id: "help", label: "Help", onClick: () => controls?.toggle("help") }]}
            />
          }
        >
          <Rows list={invoices.slice(0, 8)} onOpen={() => controls?.setOpen("details")} />
          <Button className="self-start" onClick={() => controls?.setOpen("comments")}>
            Read the Comments
          </Button>
        </Page>
      </div>
      <SidePanels panels={panels} label="Invoice Panels" />
    </div>
  );
}

/** The page moves aside for a panel. Drag its edge, switch with the icons, Escape closes it. */
export const SidePanel = meta.story({
  render: () => (
    <SidePanelsProvider defaultOpen="comments">
      <Beside />
    </SidePanelsProvider>
  ),
  play: async () => {
    if (window.innerWidth < 1056) return;
    await userEvent.click(screen.getAllByRole("button", { name: "Help" })[0] as HTMLElement);
    const panel = await screen.findByRole("complementary", { name: "Help" });
    await settled();
    await expect(within(panel).getByText("Approving an Invoice")).toBeVisible();
    await settled();
  },
});
