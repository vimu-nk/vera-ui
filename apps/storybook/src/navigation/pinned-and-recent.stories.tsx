import {
  PinButton,
  PinnedAndRecent,
  SideNavigation,
  SideNavigationProvider,
  type SideNavigationState,
  usePinnedAndRecent,
} from "@vera-ui/react";
import { expect, fireEvent, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { recordIcons, records, sections } from "./data";
import { StoryRouter } from "./router";

const meta = preview.meta({
  title: "Navigation/Pinned and Recent",
  component: PinnedAndRecent,
  parameters: { layout: "fullscreen" },
});

const pick = (...ids: string[]) => ids.flatMap((id) => (records[id] ? [records[id]] : []));

function Shell({ path, state }: { path: string; state: SideNavigationState }) {
  const record = records[path.replace("record/", "")] ?? null;
  const lists = usePinnedAndRecent({
    current: record,
    initial: { pinned: pick("inv2087", "nicole", "wp"), recent: pick("exam", "bank") },
  });
  return (
    <SideNavigationProvider defaultState={state}>
      <div className="flex h-[720px]">
        <SideNavigation sections={sections} current={path}>
          <PinnedAndRecent state={lists} current={record?.id} icons={recordIcons} />
        </SideNavigation>
        <main className="flex-1 bg-background p-6">
          <div className="flex items-center gap-2">
            <h1 className="type-heading-04">{record?.label ?? "Home"}</h1>
            {record && <PinButton record={record} state={lists} />}
          </div>
          <p className="mt-1 max-w-md type-body-01 text-text-secondary">
            Drag a pinned row, press Alt and an arrow key on it, or use its menu to change the
            order.
          </p>
        </main>
      </div>
    </SideNavigationProvider>
  );
}

const list = (name: string) => within(screen.getByRole("region", { name }));
const names = (name: string) =>
  list(name)
    .getAllByRole("link")
    .map((el) => el.textContent);

/** What people pinned, in their own order, and what they opened last. */
export const Default = meta.story({
  render: () => (
    <StoryRouter start="record/exam">{(path) => <Shell path={path} state="open" />}</StoryRouter>
  ),
  play: async () => {
    await expect(names("Pinned")).toEqual(["Invoice 2087", "Nicole Parker", "GFH-4070"]);
    // Keyboard: Alt and an arrow key moves a pinned row.
    list("Pinned").getByRole("link", { name: "Invoice 2087" }).focus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await expect(names("Pinned")).toEqual(["Nicole Parker", "Invoice 2087", "GFH-4070"]);
    // The pin beside the title moves the record from Recent to Pinned.
    await userEvent.click(
      within(screen.getByRole("main")).getByRole("button", { name: "Pin Grade 11 Final Exams" }),
    );
    await expect(names("Pinned")).toHaveLength(4);
    await expect(names("Recent")).toEqual(["March Bank Match"]);
    // Opening a record puts it at the top of Recent once it is not pinned.
    await userEvent.click(list("Recent").getByRole("link", { name: "March Bank Match" }));
    await expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("March Bank Match");
  },
});

/** Dragging with the mouse. */
export const DragToReorder = meta.story({
  render: () => (
    <StoryRouter start="home">{(path) => <Shell path={path} state="open" />}</StoryRouter>
  ),
  play: async () => {
    const row = list("Pinned").getByRole("link", { name: "Invoice 2087" });
    const box = row.getBoundingClientRect();
    const mouse = { pointerType: "mouse", button: 0, clientX: box.left + 40 };
    fireEvent.pointerDown(row, { ...mouse, clientY: box.top + 10 });
    fireEvent.pointerMove(window, { ...mouse, clientY: box.top + 40 });
    fireEvent.pointerMove(window, { ...mouse, clientY: box.top + 80 });
    fireEvent.pointerUp(window, { ...mouse, clientY: box.top + 80 });
    await waitFor(() =>
      expect(names("Pinned")).toEqual(["Nicole Parker", "GFH-4070", "Invoice 2087"]),
    );
    fireEvent.click(document.body);
  },
});

/** On the rail, both lists share one icon and open beside it. */
export const OnTheRail = meta.story({
  render: () => (
    <StoryRouter start="home">{(path) => <Shell path={path} state="rail" />}</StoryRouter>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Pinned and Recent" }));
    const item = await screen.findByRole("menuitem", { name: "Nicole Parker" });
    await waitFor(() => expect(item).toBeVisible());
  },
});
