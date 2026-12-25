import { House, Receipt, Truck, User } from "@phosphor-icons/react";
import { type WorkspaceTab, WorkspaceTabs } from "@vera-ui/react";
import { useState } from "react";
import { expect, fireEvent, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Navigation/Workspace Tabs",
  component: WorkspaceTabs,
  parameters: { layout: "fullscreen" },
});

const start: WorkspaceTab[] = [
  { id: "home", label: "Home", icon: House, fixed: true },
  { id: "inv", label: "Invoice 2087", icon: Receipt, dirty: true },
  { id: "nicole", label: "Nicole Parker", icon: User },
  { id: "van", label: "GFH-4070", icon: Truck },
];

function Demo({ first = start }: { first?: WorkspaceTab[] }) {
  const [tabs, setTabs] = useState(first);
  const [current, setCurrent] = useState<string | null>("nicole");
  const [made, setMade] = useState(1);
  return (
    <div className="min-h-72 bg-background">
      <WorkspaceTabs
        tabs={tabs}
        current={current}
        onSelect={setCurrent}
        onClose={(ids, next) => {
          setTabs((list) => list.filter((tab) => !ids.includes(tab.id)));
          if (ids.includes(current ?? "")) setCurrent(next);
        }}
        onNew={() => {
          const id = `new-${made}`;
          setTabs((list) => [...list, { id, label: `New Order ${made}`, icon: Receipt }]);
          setCurrent(id);
          setMade(made + 1);
        }}
        newLabel="New Order"
      />
      <main className="p-6">
        <h1 className="type-heading-04">
          {tabs.find((tab) => tab.id === current)?.label ?? "Nothing Open"}
        </h1>
        <p className="mt-1 max-w-lg type-body-01 text-text-secondary">
          The dot means unsaved work. Close with ✕, a middle click, or Delete; right-click for more.
        </p>
      </main>
    </div>
  );
}

const open = () => screen.getAllByRole("button", { name: /^Close / }).length;

/** Several records open at once. Closing one with unsaved work asks first. */
export const Default = meta.story({
  render: () => <Demo />,
  play: async () => {
    // A middle click closes, and the neighbor takes over.
    const nicole = screen.getByRole("button", { name: "Nicole Parker" });
    fireEvent(nicole, new MouseEvent("auxclick", { bubbles: true, button: 1 }));
    await expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("GFH-4070");
    await expect(open()).toBe(2);
    // Unsaved work asks first, and can be kept.
    await userEvent.click(screen.getByRole("button", { name: "Close Invoice 2087" }));
    await userEvent.click(await screen.findByRole("button", { name: "Keep Editing" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    await expect(open()).toBe(2);
    await userEvent.click(screen.getByRole("button", { name: "New Order" }));
    await expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("New Order 1");
  },
});

/** Delete closes the tab under the keyboard and moves on to the next one. */
export const Keyboard = meta.story({
  render: () => <Demo />,
  play: async () => {
    screen.getByRole("button", { name: "Nicole Parker" }).focus();
    await userEvent.keyboard("{Delete}");
    await waitFor(() => expect(screen.getByRole("button", { name: "GFH-4070" })).toHaveFocus());
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(screen.getByRole("button", { name: "Home" })).toHaveFocus();
  },
});

/** With many open, tabs get narrower, then the row scrolls. The number lists them all. */
export const Many = meta.story({
  render: () => (
    <Demo
      first={[
        ...start,
        ...Array.from({ length: 14 }, (_, i) => ({
          id: `o${i}`,
          label: `Order ${3010 + i}`,
          icon: Receipt,
        })),
      ]}
    />
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "All Open Tabs, 18" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Order 3021" }));
    await expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Order 3021");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  },
});
