import {
  CalendarCheck,
  ChatCircle,
  Copy,
  DownloadSimple,
  House,
  Money,
  Plus,
  Question,
  Receipt,
  Trash,
  UploadSimple,
  Users,
} from "@phosphor-icons/react";
import {
  AccountMenu,
  ActionBar,
  AppHeader,
  AppHeaderAction,
  AppShell,
  BottomNavigation,
  Breadcrumbs,
  Button,
  Container,
  EmptyState,
  Field,
  GridItem,
  KeyFigure,
  KeyValueList,
  LayoutGrid,
  Lozenge,
  NotificationBell,
  Page,
  PageHeader,
  SideNavigation,
  SidePanels,
  SplitView,
  TabNavigation,
  TextArea,
  TextInput,
  useSidePanels,
  WorkspaceSwitcher,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { sections, VeraMark, workspaces } from "../navigation/data";
import { StoryRouter } from "../navigation/router";
import { invoices, useNotifications, usePanels } from "./data";
import { invoiceColumns, Rows } from "./views";

const meta = preview.meta({
  title: "Layout/Everything Together",
  component: AppShell,
  parameters: { layout: "fullscreen" },
  args: { children: null },
});

type Go = (path: string) => void;

function Shell({ path, go }: { path: string; go: Go }): ReactElement {
  const [workspace, setWorkspace] = useState("new-york");
  const bell = useNotifications();
  const panels = usePanels();
  const [area = "home", ...rest] = path.split("/");
  return (
    <AppShell
      // A list and the record beside it are one page, so opening a record does not start over.
      pageKey={area}
      header={
        <AppHeader
          logo={<VeraMark />}
          product="Vera Finance"
          search={{ onOpen: () => {} }}
          actions={
            <>
              <AppHeaderAction icon={Plus} label="Create" className="max-md:hidden" />
              <AppHeaderAction icon={Question} label="Help" className="max-md:hidden" />
              <NotificationBell {...bell} settingsHref="alerts" />
            </>
          }
          account={
            <AccountMenu name="Nicole Parker" email="nicole@example.com" onSignOut={() => {}} />
          }
        />
      }
      navigation={
        <SideNavigation
          sections={sections}
          current={area}
          resizable
          header={
            <WorkspaceSwitcher
              label="Company"
              workspaces={workspaces}
              value={workspace}
              onValueChange={setWorkspace}
            />
          }
        />
      }
      bottomNavigation={
        <BottomNavigation
          current={area}
          items={[
            { id: "home", label: "Home", icon: House, href: "home" },
            { id: "approvals", label: "Approvals", icon: CalendarCheck, href: "approvals" },
            { id: "invoices", label: "Invoices", icon: Receipt, href: "invoices" },
            { id: "employees", label: "People", icon: Users, href: "employees" },
            { id: "payroll", label: "Payroll", icon: Money, href: "payroll" },
          ]}
        />
      }
      panels={<SidePanels panels={panels} />}
    >
      {area === "invoices" ? (
        <Invoices open={rest} go={go} />
      ) : area === "new" ? (
        <NewInvoice go={go} />
      ) : area === "record" ? (
        <Record go={go} />
      ) : (
        <Home go={go} />
      )}
    </AppShell>
  );
}

function Home({ go }: { go: Go }) {
  return (
    <Page
      header={
        <PageHeader
          title="Good Morning, Nicole"
          description="Three invoices need you today."
          action={{ id: "new", label: "New Invoice", icon: Plus, onClick: () => go("new") }}
          actions={[{ id: "export", label: "Export", icon: DownloadSimple }]}
        />
      }
    >
      <LayoutGrid>
        {(
          [
            ["Open Invoices", 38, -0.06, "down"],
            ["Overdue", 5, 0.25, "down"],
            ["Paid This Month", 112, 0.08, "up"],
            ["Average Days to Pay", 17, -0.1, "down"],
          ] as const
        ).map(([label, value, change, good]) => (
          <GridItem key={label} span="quarter">
            <KeyFigure
              label={label}
              value={value}
              trend={{ change, comparison: "on last month", goodWhen: good }}
            />
          </GridItem>
        ))}
        <GridItem span="two-thirds">
          <Container title="Waiting for You" padding="none">
            <Rows list={invoices.slice(0, 6)} onOpen={(id) => go(`invoices/${id}`)} />
          </Container>
        </GridItem>
        <GridItem span="third">
          <Container title="This Week">
            <KeyValueList
              layout="beside"
              items={[
                { label: "Invoices Sent", value: "24" },
                { label: "Reminders Sent", value: "6" },
                { label: "Payments In", value: "$21,400" },
                { label: "Payments Out", value: "$9,800" },
              ]}
            />
          </Container>
        </GridItem>
        <GridItem>
          <Container title="All Invoices" padding="none">
            <Rows list={invoices} onOpen={(id) => go(`invoices/${id}`)} />
          </Container>
        </GridItem>
      </LayoutGrid>
    </Page>
  );
}

function Invoices({ open, go }: { open: string[]; go: Go }) {
  const columns = invoiceColumns(open, (next) => go(["invoices", ...next].join("/")));
  return (
    <Page
      fill
      header={
        <PageHeader
          title="Invoices"
          action={{ id: "new", label: "New Invoice", icon: Plus, onClick: () => go("new") }}
          actions={[
            { id: "export", label: "Export", icon: DownloadSimple },
            { id: "import", label: "Import", icon: UploadSimple, menuOnly: true },
          ]}
        />
      }
    >
      <SplitView
        columns={columns}
        onClose={(id) => {
          const at = columns.findIndex((column) => column.id === id);
          go(["invoices", ...open.slice(0, at - 1)].join("/"));
        }}
        empty={
          <EmptyState size="sm" icon={Receipt} title="No Invoice Open" headingLevel={3}>
            Choose one from the list to see it here.
          </EmptyState>
        }
      />
    </Page>
  );
}

function Record({ go }: { go: Go }) {
  const panels = useSidePanels();
  return (
    <Page
      header={
        <PageHeader
          breadcrumbs={
            <Breadcrumbs
              items={[{ label: "Invoices", href: "invoices" }, { label: "Invoice 2087" }]}
            />
          }
          title="Invoice 2087"
          status={<Lozenge tone="warning">Waiting</Lozenge>}
          action={{ id: "approve", label: "Approve" }}
          actions={[
            {
              id: "comments",
              label: "Comments",
              icon: ChatCircle,
              onClick: () => panels?.toggle("comments"),
            },
            { id: "download", label: "Download", icon: DownloadSimple },
            { id: "copy", label: "Duplicate", icon: Copy, menuOnly: true },
            { id: "delete", label: "Delete", icon: Trash, tone: "danger", menuOnly: true },
          ]}
          facts={[
            { label: "Customer", value: "Lansdowne Traders" },
            { label: "Total", value: "$4,505" },
            { label: "Due Date", value: "December 27, 2026" },
            { label: "Owner", value: "Diana Foster" },
          ]}
          tabs={
            <TabNavigation
              aria-label="Invoice Pages"
              current="overview"
              items={[
                { id: "overview", label: "Overview", href: "record" },
                { id: "payments", label: "Payments", href: "record" },
                { id: "files", label: "Files", href: "record", count: 3 },
              ]}
            />
          }
        />
      }
    >
      {["Lines", "Delivery", "Payments", "Notes"].map((title) => (
        <Container key={title} title={title} padding="none">
          <Rows list={invoices.slice(0, 5)} onOpen={(id) => go(`invoices/${id}`)} />
        </Container>
      ))}
    </Page>
  );
}

function NewInvoice({ go }: { go: Go }) {
  return (
    <Page
      width="form"
      header={
        <PageHeader
          title="New Invoice"
          breadcrumbs={
            <Breadcrumbs
              items={[{ label: "Invoices", href: "invoices" }, { label: "New Invoice" }]}
            />
          }
        />
      }
      footer={
        <ActionBar note="Draft saved 2 min ago">
          <Button variant="secondary" onClick={() => go("invoices")}>
            Cancel
          </Button>
          <Button onClick={() => go("invoices/2087")}>Create Invoice</Button>
        </ActionBar>
      }
    >
      {["Customer", "Delivery", "Payment"].map((title) => (
        <Container key={title} title={title}>
          <LayoutGrid>
            <GridItem span="half">
              <Field label="Name">
                <TextInput />
              </Field>
            </GridItem>
            <GridItem span="half">
              <Field label="Reference">
                <TextInput />
              </Field>
            </GridItem>
            <GridItem>
              <Field label="Notes" optional>
                <TextArea />
              </Field>
            </GridItem>
          </LayoutGrid>
        </Container>
      ))}
    </Page>
  );
}

const app = (start: string) => () => (
  <StoryRouter start={start}>{(path, go) => <Shell path={path} go={go} />}</StoryRouter>
);

/** Nothing still moving: half-faded words would fail the contrast check. */
const settled = () =>
  waitFor(() =>
    expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
  );

/** The whole frame, working: open the bell, a panel, an invoice, then its customer. */
export const Default = meta.story({
  render: app("invoices"),
  play: async () => {
    const list = screen.getByRole("region", { name: "All Invoices" });
    await userEvent.click(within(list).getByRole("button", { name: /Invoice 2087/ }));
    await settled();
    await expect(screen.getByRole("region", { name: "Invoice 2087" })).toBeVisible();
  },
});

/** A dashboard. Its cards look at the room they have, so they regroup when a panel opens. */
export const Dashboard = meta.story({ render: app("home") });

/** A record with facts and tabs. Scroll it: the header settles into one slim line. */
export const RecordPage = meta.story({ render: app("record") });

/** A long form with an Action Bar that stays in view. */
export const FormPage = meta.story({ render: app("new") });

/** Comments beside the page, so people can read and answer at once. */
export const WithPanelOpen = meta.story({
  render: app("record"),
  play: async () => {
    if (window.innerWidth < 1056) return;
    const strip = screen.getByRole("navigation", { name: "Panels" });
    await userEvent.click(within(strip).getByRole("button", { name: /Comments/ }));
    const panel = await screen.findByRole("complementary", { name: "Comments" });
    await expect(panel).toHaveFocus();
    await settled();
    await expect(within(panel).getByText(/split the delivery/)).toBeVisible();
    // Escape closes it, and the keyboard goes back to where it was.
    await userEvent.keyboard("{Escape}");
    await expect(within(strip).getByRole("button", { name: /Comments/ })).toHaveFocus();
    await userEvent.click(within(strip).getByRole("button", { name: /Comments/ }));
    await settled();
  },
});

/** A new page starts at the top, and Back returns to where people had scrolled. */
export const KeepsYourPlace = meta.story({
  render: app("home"),
  play: async () => {
    const scrolled = () => document.getElementById("main")?.scrollTop || window.scrollY;
    const move = (top: number) => {
      document.getElementById("main")?.scrollTo({ top, behavior: "instant" });
      if (!document.getElementById("main")?.scrollTop) window.scrollTo({ top });
    };
    move(300);
    await waitFor(() => expect(scrolled()).toBe(300));
    // Gives the scroll event its turn, as it has when people scroll.
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const main = document.getElementById("main") as HTMLElement;
    await userEvent.click(within(main).getByRole("button", { name: "New Invoice" }));
    await expect(
      await screen.findByRole("heading", { level: 1, name: "New Invoice" }),
    ).toBeVisible();
    await expect(scrolled()).toBe(0);
    window.dispatchEvent(new PopStateEvent("popstate"));
    await userEvent.click(screen.getAllByRole("link", { name: "Home" })[0] as HTMLElement);
    await waitFor(() => expect(scrolled()).toBe(300));
    await settled();
  },
});

function Sections(): ReactElement {
  const [page, setPage] = useState("orders");
  // What a router does: the address first, then the page.
  const open = (next: string, hash = "") => {
    window.history.replaceState(
      null,
      "",
      hash || window.location.pathname + window.location.search,
    );
    setPage(next);
  };
  return (
    <AppShell pageKey={page}>
      <Page header={<PageHeader title={page === "orders" ? "Orders" : "Nicole Parker"} />}>
        {page === "orders" ? (
          <Button onClick={() => open("profile", "#activity")}>See the Activity</Button>
        ) : (
          <>
            <div className="h-[150dvh]">About Nicole</div>
            <section id="activity" aria-label="Activity" className="h-[150dvh]">
              <Button onClick={() => open("orders")}>Back to Orders</Button>
            </section>
          </>
        )}
      </Page>
    </AppShell>
  );
}

/** A link such as /profile#activity opens the page at that section, not at the top. */
export const OpensAtASection = meta.story({
  render: () => <Sections />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "See the Activity" }));
    const section = await canvas.findByRole("region", { name: "Activity" });
    await waitFor(() => expect(section.getBoundingClientRect().top).toBeLessThan(200));
    await expect(section.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
    // A page without a section in its address still starts at the top.
    await userEvent.click(canvas.getByRole("button", { name: "Back to Orders" }));
    await waitFor(() => expect(canvas.getByRole("heading", { level: 1 })).toBeVisible());
    await expect(document.querySelector("main")?.scrollTop).toBe(0);
  },
});

/** A video or a map reaches the right edge, without a strip for a scrollbar that never comes. */
export const EdgeToEdge = meta.story({
  render: () => (
    <AppShell>
      <Page width="edge" fill>
        <div className="flex-1 bg-background-inverse" data-testid="video" />
      </Page>
    </AppShell>
  ),
  play: async ({ canvas }) => {
    const video = canvas.getByTestId("video").getBoundingClientRect();
    await expect(video.left).toBe(0);
    await expect(video.right).toBe(document.documentElement.clientWidth);
    await expect(video.bottom).toBeCloseTo(window.innerHeight, 0);
  },
});
