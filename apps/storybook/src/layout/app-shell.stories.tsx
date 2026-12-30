import { ChatCircle, House, Receipt, Users } from "@phosphor-icons/react";
import {
  AppHeader,
  AppShell,
  Button,
  Page,
  PageHeader,
  SideNavigation,
  SidePanels,
  useSidePanels,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { StoryRouter } from "../navigation/router";
import { settled } from "./settled";

const meta = preview.meta({
  title: "Layout/App Shell",
  component: AppShell,
  parameters: { layout: "fullscreen" },
  args: { children: null },
});

/** Stands for the content of a page, so the frame around it is what people look at. */
const Room = ({ tall = false }: { tall?: boolean }) => (
  <div
    className={`rounded-container border border-border-strong-01 border-dashed ${tall ? "h-[150dvh]" : "h-60"}`}
  />
);

function Comments(): ReactElement {
  const panels = useSidePanels();
  return (
    <Button variant="secondary" onClick={() => panels?.toggle("comments")}>
      Comments
    </Button>
  );
}

function Shell({ path, go }: { path: string; go: (path: string) => void }): ReactElement {
  const title = path === "home" ? "Home" : path === "new" ? "New Invoice" : "Invoices";
  return (
    <AppShell
      pageKey={path}
      header={<AppHeader product="Finance" search={{ onOpen: () => {} }} />}
      navigation={
        <SideNavigation
          current={path}
          sections={[
            {
              id: "main",
              items: [
                { id: "home", label: "Home", icon: House, href: "home" },
                { id: "invoices", label: "Invoices", icon: Receipt, href: "invoices" },
                { id: "people", label: "People", icon: Users, href: "people" },
              ],
            },
          ]}
        />
      }
      panels={
        <SidePanels
          panels={[
            {
              id: "comments",
              label: "Comments",
              icon: ChatCircle,
              content: <p className="p-4 type-body-01">Can we split the delivery?</p>,
            },
          ]}
        />
      }
    >
      <Page header={<PageHeader title={title} />}>
        <div className="flex gap-2">
          <Button onClick={() => go("new")}>New Invoice</Button>
          <Comments />
        </div>
        <Room tall={path === "home"} />
      </Page>
    </AppShell>
  );
}

const app = (start: string) => () => (
  <StoryRouter start={start}>{(path, go) => <Shell path={path} go={go} />}</StoryRouter>
);

/**
 * The frame: a header, the navigation, side panels, and room for a page. The header and the
 * navigation are one surface, and the search starts where the page starts.
 */
export const Default = meta.story({
  render: app("invoices"),
  play: async ({ canvas }) => {
    if (window.innerWidth < 1056) return;
    const nav = screen.getByRole("navigation", { name: "Main" });
    const search = canvas.getByRole("button", { name: /Search or Jump To/ });
    const bar = search.closest("header") as HTMLElement;
    await expect(getComputedStyle(nav).backgroundColor).toBe(getComputedStyle(bar).backgroundColor);
    const start = (el: HTMLElement) => el.getBoundingClientRect().left;
    const title = canvas.getByRole("heading", { level: 1 });
    await waitFor(() => expect(Math.abs(start(search) - start(title))).toBeLessThan(1.5));
    // Folded, the search comes along instead of leaving a hole.
    const before = start(search);
    await userEvent.click(canvas.getByRole("button", { name: "Fold Navigation" }));
    await waitFor(() => expect(start(search)).toBeLessThan(before - 40));
    await userEvent.click(canvas.getByRole("button", { name: "Open Navigation" }));
    await waitFor(() => expect(Math.abs(start(search) - before)).toBeLessThan(1));
    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.unhover(nav);
    await settled();
  },
});

/** Comments beside the page, so people can read and answer at once. */
export const WithPanelOpen = meta.story({
  render: app("invoices"),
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
