import { KeyboardShortcuts } from "@vera-ui/react";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const groups = [
  {
    title: "General",
    shortcuts: [
      { label: "Search Everything", keys: ["mod", "k"] },
      { label: "Show Shortcuts", keys: ["?"] },
      { label: "Go to Notifications", keys: ["g", "n"] },
    ],
  },
  {
    title: "Tables",
    shortcuts: [
      { label: "Select Row", keys: ["x"] },
      { label: "Open Row", keys: ["enter"] },
      { label: "Next Record in Drawer", keys: ["alt", "down"] },
    ],
  },
  {
    title: "Editing",
    shortcuts: [
      { label: "Save", keys: ["mod", "s"] },
      { label: "Undo", keys: ["mod", "z"] },
    ],
  },
];

const meta = preview.meta({
  title: "Overlays/Keyboard Shortcuts",
  component: KeyboardShortcuts,
  args: { groups },
});

export const Default = meta.story({
  render: (args) => (
    <>
      <p className="type-body-compact-01 text-text-secondary">Press ? to see every shortcut.</p>
      <KeyboardShortcuts {...args} />
    </>
  ),
  play: async ({ userEvent }) => {
    await userEvent.keyboard("?");
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Keyboard Shortcuts" })).toBeVisible(),
    );
    await userEvent.type(screen.getByRole("searchbox", { name: "Filter Shortcuts" }), "undo");
    await waitFor(() => expect(screen.queryByText("Select Row")).toBeNull());
    await expect(screen.getByText("Undo")).toBeVisible();
  },
});
