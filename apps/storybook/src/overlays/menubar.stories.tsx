import {
  Menu,
  Menubar,
  MenubarTrigger,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuSeparator,
} from "@vera-ui/react";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Overlays/Menubar",
  component: Menubar,
});

export const ReportBuilder = meta.story({
  name: "Report builder",
  render: () => (
    <Menubar>
      <Menu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenuContent>
          <MenuItem shortcut={["mod", "n"]}>New Report</MenuItem>
          <MenuItem shortcut={["mod", "o"]}>Open</MenuItem>
          <MenuSeparator />
          <MenuItem shortcut={["mod", "p"]}>Print</MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenuContent>
          <MenuItem shortcut={["mod", "z"]}>Undo</MenuItem>
          <MenuItem shortcut={["mod", "shift", "z"]}>Redo</MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenuContent>
          <MenuCheckboxItem defaultChecked>Show Grid</MenuCheckboxItem>
          <MenuCheckboxItem>Show Totals Row</MenuCheckboxItem>
        </MenuContent>
      </Menu>
    </Menubar>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("menuitem", { name: "File" }));
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /New Report/ })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});
