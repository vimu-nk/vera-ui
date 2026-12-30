import { Folder, Gear, Plus } from "@phosphor-icons/react";
import {
  AccountMenu,
  AppHeader,
  AppShell,
  Button,
  Icon,
  IconButton,
  type NavSection,
  Prose,
  SecondaryNavigation,
  SideNavigation,
  type SideNavigationProps,
  SideNavigationProvider,
  type SideNavigationState,
  Tree,
  type TreeItem,
  useSideNavigation,
  WorkspaceSwitcher,
} from "@vera-ui/react";
import { useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { sections, settings, workspaces } from "./data";
import { StoryRouter } from "./router";

const meta = preview.meta({
  title: "Navigation/Side Navigation",
  component: SideNavigation,
  parameters: { layout: "fullscreen" },
});

const nameOf = (list: NavSection[], id: string) =>
  list.flatMap((s) => s.items.flatMap((i) => [i, ...(i.items ?? [])])).find((i) => i.id === id)
    ?.label ?? id;

function Page({ path }: { path: string }) {
  const nav = useSideNavigation();
  return (
    <main className="min-w-0 flex-1 bg-background p-6 text-text-primary">
      <div className="mb-4 flex items-center gap-3 md:hidden">
        <Button variant="secondary" size="lg" onClick={() => nav?.setPhoneOpen(true)}>
          Menu
        </Button>
      </div>
      <h1 className="type-heading-04">{nameOf([...sections, ...settings], path)}</h1>
      <p className="mt-1 max-w-md type-body-01 text-text-secondary">
        Choose another page and watch the marker glide to it. Ctrl B folds the navigation.
      </p>
    </main>
  );
}

function Demo({
  start = "stock",
  state,
  ...props
}: Partial<SideNavigationProps> & { start?: string; state?: SideNavigationState }) {
  const [workspace, setWorkspace] = useState("new-york");
  return (
    <StoryRouter start={start}>
      {(path) => (
        <SideNavigationProvider defaultState={state}>
          <div className="flex h-[640px] max-h-dvh">
            <SideNavigation
              sections={sections}
              current={path}
              header={
                <WorkspaceSwitcher
                  label="Company"
                  workspaces={workspaces}
                  value={workspace}
                  onValueChange={setWorkspace}
                />
              }
              footer={
                <AccountMenu
                  variant="row"
                  name="Nicole Parker"
                  email="nicole@example.com"
                  onSignOut={() => {}}
                />
              }
              {...props}
            />
            <Page path={path} />
          </div>
        </SideNavigationProvider>
      )}
    </StoryRouter>
  );
}

const nav = () => screen.getByRole("navigation", { name: "Main" });

/** Sections, counts, one level of pages, and a quick action on each row. */
export const Default = meta.story({
  render: () => <Demo state="open" />,
  play: async () => {
    const main = within(nav());
    await expect(main.getByRole("link", { name: /^Stock/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    // A group opens, and its page becomes current.
    const people = main.getByRole("button", { name: "People" });
    await expect(people).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(people);
    await expect(people).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(main.getByRole("link", { name: "Employees" }));
    await expect(main.getByRole("link", { name: "Employees" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Employees");
    await expect(main.getByRole("button", { name: "New Employee" })).toBeInTheDocument();
  },
});

/** Folded to icons. Names show as tooltips, groups open a menu beside the rail. */
export const Rail = meta.story({
  render: () => <Demo state="rail" start="orders" />,
  play: async () => {
    const main = within(nav());
    await waitFor(() => expect(nav().getBoundingClientRect().width).toBe(48));
    await userEvent.click(main.getByRole("button", { name: "Sales" }));
    const quotes = await screen.findByRole("menuitem", { name: "Quotes" });
    await waitFor(() => expect(quotes).toBeVisible());
    await expect(screen.getByRole("menuitem", { name: "Orders" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await userEvent.click(quotes);
    await expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Quotes");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  },
});

/** Ctrl B folds it and opens it again. The choice can be remembered with `storageKey`. */
export const FoldWithKeyboard = meta.story({
  render: () => <Demo state="open" />,
  play: async () => {
    await expect(nav()).toHaveAttribute("data-state", "open");
    await userEvent.keyboard("{Control>}b{/Control}");
    await expect(nav()).toHaveAttribute("data-state", "rail");
    await userEvent.keyboard("{Control>}b{/Control}");
    await expect(nav()).toHaveAttribute("data-state", "open");
    await waitFor(() => expect(nav().getBoundingClientRect().width).toBe(232));
  },
});

/** The button at the top folds it to icons, stays there, and opens it again. */
export const FoldWithTheButton = meta.story({
  render: () => <Demo state="open" title="Warehouse" header={undefined} />,
  play: async () => {
    const menu = await screen.findByRole("navigation", { name: "Warehouse" });
    const top = () => within(menu).getByRole("button", { name: /Navigation$/ });
    await userEvent.click(screen.getByRole("button", { name: "Fold Navigation" }));
    await waitFor(() => expect(menu.getBoundingClientRect().width).toBe(48));
    await expect(top()).toHaveFocus();
    await expect(top().getBoundingClientRect().top).toBeLessThan(
      within(menu)
        .getByRole("link", { name: /^Stock/ })
        .getBoundingClientRect().top,
    );
    await userEvent.click(screen.getByRole("button", { name: "Open Navigation" }));
    await waitFor(() => expect(menu.getBoundingClientRect().width).toBe(232));
    await expect(within(menu).getByText("Warehouse")).toBeVisible();
    await userEvent.unhover(top());
    top().blur();
    await settled();
  },
});

/**
 * With `collapse="hidden"` nothing stays on the screen, so the button is in the App Header.
 */
export const FoldsAway = meta.story({
  render: () => (
    <AppShell
      navigationOptions={{ collapse: "hidden", defaultState: "open" }}
      header={<AppHeader product="Warehouse" />}
      navigation={<SideNavigation sections={sections} current="stock" />}
    >
      <h1 className="p-6 type-heading-04">Stock</h1>
    </AppShell>
  ),
  play: async () => {
    const menu = nav();
    const button = screen.getByRole("button", { name: "Navigation" });
    await expect(screen.queryByRole("button", { name: "Fold Navigation" })).toBeNull();
    await userEvent.click(button);
    await waitFor(() => expect(menu.getBoundingClientRect().width).toBe(0));
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button);
    await waitFor(() => expect(menu.getBoundingClientRect().width).toBe(232));
    await userEvent.unhover(button);
    button.blur();
    await settled();
  },
});

/** Press G: each page shows its letter. Press the letter to go there from anywhere. */
export const GoToShortcuts = meta.story({
  render: () => <Demo state="open" />,
  play: async () => {
    await userEvent.keyboard("g");
    await waitFor(() =>
      expect(nav().querySelectorAll("kbd > kbd, kbd kbd").length).toBeGreaterThan(3),
    );
    await userEvent.keyboard("p");
    await expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Payroll");
    await userEvent.keyboard("g");
  },
});

/** For long lists: type a few letters and press Enter to go to the first match. */
export const Filter = meta.story({
  render: () => <Demo state="open" filter />,
  play: async () => {
    const box = screen.getByRole("searchbox", { name: "Filter Pages" });
    await userEvent.type(box, "ord");
    const main = within(nav());
    await waitFor(() => expect(main.getByRole("link", { name: "Orders" })).toBeVisible());
    await expect(main.queryByRole("link", { name: /^Stock/ })).not.toBeInTheDocument();
    await userEvent.keyboard("{Enter}");
    await expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Orders");
    await waitFor(() => expect(box).toHaveValue(""));
    await userEvent.type(box, "zebra");
    await expect(main.getByText("No pages match “zebra”.")).toBeVisible();
  },
});

/** Drag the edge, or focus it and use the arrow keys. Dragged very narrow, it becomes a rail. */
export const Resizable = meta.story({
  render: () => <Demo state="open" resizable />,
  play: async () => {
    const edge = screen.getByRole("separator", { name: "Resize Navigation" });
    edge.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await waitFor(() => expect(nav().getBoundingClientRect().width).toBeGreaterThan(232));
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(nav().getBoundingClientRect().width).toBe(232));
  },
});

/**
 * A second list for one big area. The main navigation folds to icons while it is there and
 * opens again afterward. On phones it is a button above the page.
 */
export const WithSecondaryNavigation = meta.story({
  render: () => {
    const list: NavSection[] = [
      ...sections,
      { id: "end", items: [{ id: "settings", label: "Settings", icon: Gear, href: "profile" }] },
    ];
    return (
      <StoryRouter start="profile">
        {(path) => {
          const inSettings = settings.some((s) => s.items.some((i) => i.id === path));
          return (
            <SideNavigationProvider defaultState="open">
              <div className="flex h-[640px] max-h-dvh max-md:block">
                <SideNavigation sections={list} current={inSettings ? "settings" : path} />
                {inSettings && (
                  <SecondaryNavigation title="Settings" sections={settings} current={path} />
                )}
                <Page path={path} />
              </div>
            </SideNavigationProvider>
          );
        }}
      </StoryRouter>
    );
  },
  play: async () => {
    await expect(nav()).toHaveAttribute("data-state", "rail");
    const second = within(screen.getByRole("navigation", { name: "Settings" }));
    await userEvent.click(second.getByRole("link", { name: "Billing" }));
    await expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Billing");
    await userEvent.click(within(nav()).getByRole("link", { name: "Payroll" }));
    await expect(nav()).toHaveAttribute("data-state", "open");
  },
});

/**
 * In a smaller box than the page, for example an example in a help text, it is no taller than the
 * box, and the text around it leaves its rows alone.
 */
export const InsideAText = meta.story({
  render: () => (
    <AppShell>
      <Prose className="p-6">
        <p>The second list of an area looks like this:</p>
        <div className="flex h-72 border border-border-subtle-01 max-md:block max-md:h-auto">
          <SecondaryNavigation title="Settings" sections={settings} current="billing" />
          <section aria-label="Page" className="flex-1" />
        </div>
      </Prose>
    </AppShell>
  ),
  play: async () => {
    const list = screen.getByRole("navigation", { name: "Settings" });
    await expect(list.getBoundingClientRect().height).toBeLessThanOrEqual(288);
    const row = within(list).getByRole("link", { name: "Billing" }).closest("li") as HTMLElement;
    await expect(getComputedStyle(row).paddingInlineStart).toBe("0px");
    // The page people are on is in view, although it is the last one of a long list.
    await waitFor(() =>
      expect(row.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        list.getBoundingClientRect().bottom,
      ),
    );
  },
});

const folders: TreeItem[] = [
  {
    id: "terms",
    label: "Terms",
    icon: Folder,
    children: [{ id: "spring", label: "Spring", icon: Folder }],
  },
  { id: "letters", label: "Letters", icon: Folder },
];
/**
 * Other content than pages, here a tree of folders beside the page. It stays in view while the
 * page scrolls, and folds to a rail. Folders that were open are still open afterward.
 */
export const WithOwnContent = meta.story({
  render: () => (
    <AppShell>
      <div className="flex max-md:block">
        <SecondaryNavigation
          title="Folders"
          collapsible
          rail={<IconButton icon={Folder} label="All Folders" />}
        >
          <Button size="sm" variant="secondary" startIcon={<Icon icon={Plus} />}>
            Add Folder
          </Button>
          <Tree label="All Folders" items={folders} className="mt-3" />
        </SecondaryNavigation>
        <section aria-label="Files" className="h-[200dvh] flex-1 p-6 type-body-01">
          Choose a folder.
        </section>
      </div>
    </AppShell>
  ),
  play: async () => {
    const panel = screen.getByRole("navigation", { name: "Folders" });
    const main = document.querySelector("main") as HTMLElement;
    main.scrollTo({ top: 400, behavior: "instant" });
    await waitFor(() => expect(panel.getBoundingClientRect().top).toBe(0));
    await expect(panel.getBoundingClientRect().height).toBe(main.clientHeight);
    screen.getByRole("treeitem", { name: "Terms" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    const inside = await screen.findByRole("treeitem", { name: "Spring" });
    await waitFor(() => expect(inside).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "Fold Folders" }));
    await expect(panel).toHaveAttribute("data-state", "rail");
    await waitFor(() => expect(panel.getBoundingClientRect().width).toBeLessThan(80));
    await expect(screen.queryByRole("tree")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Open Folders" }));
    await waitFor(() => expect(screen.getByRole("treeitem", { name: "Spring" })).toBeVisible());
    await userEvent.unhover(screen.getByRole("button", { name: "Fold Folders" }));
    await settled();
  },
});

/**
 * A server can't know what this browser has saved. The page starts the way the server drew it,
 * and folds right after.
 */
export const SavedOnAServerPage = meta.story({
  render: () => <div data-testid="page" />,
  play: async ({ canvas }) => {
    const key = "vera-story-hydration";
    const page = (
      <SideNavigationProvider storageKey={key} shortcut={null}>
        <SideNavigation sections={sections} current="stock" />
      </SideNavigationProvider>
    );
    const place = canvas.getByTestId("page");
    localStorage.removeItem(key);
    place.innerHTML = renderToString(page);
    localStorage.setItem(key, JSON.stringify({ state: "rail" }));
    const problems: unknown[] = [];
    const root = hydrateRoot(place, page, { onRecoverableError: (error) => problems.push(error) });
    await waitFor(() => expect(nav()).toHaveAttribute("data-state", "rail"));
    await expect(problems).toEqual([]);
    root.unmount();
    localStorage.removeItem(key);
  },
});

/**
 * A server can't know the screen's width. Its page already keeps the menu off a phone, before
 * any JavaScript runs.
 */
export const FromTheServer = meta.story({
  render: () => <Demo state="open" />,
  play: async ({ canvasElement }) => {
    const styles = [...document.querySelectorAll('style, link[rel="stylesheet"]')]
      .map((each) => each.outerHTML)
      .join("");
    const menuAt = async (width: number) => {
      const frame = document.createElement("iframe");
      frame.title = "Server page";
      frame.style.width = `${width}px`;
      frame.srcdoc = styles + renderToStaticMarkup(<Demo state="open" />);
      const loaded = new Promise((done) => frame.addEventListener("load", done, { once: true }));
      canvasElement.append(frame);
      await loaded;
      const menu = frame.contentDocument?.querySelector('nav[aria-label="Main"]');
      const display = menu && frame.contentWindow?.getComputedStyle(menu).display;
      frame.remove();
      return display;
    };
    await expect(await menuAt(1000)).toBe("flex");
    await expect(await menuAt(390)).toBe("none");
  },
});
