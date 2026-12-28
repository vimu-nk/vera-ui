import {
  Copy,
  Export,
  FileCsv,
  FilePdf,
  Gear,
  SignOut,
  SlidersHorizontal,
  User,
} from "@phosphor-icons/react";
import {
  Button,
  Icon,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSubmenu,
  MenuSubmenuContent,
  MenuSubmenuTrigger,
  MenuTrigger,
} from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Overlays/Menu",
  component: MenuContent,
});

/** With a router the page changes and the menu stays on it, so the link closes the menu. */
export const LinksCloseIt = meta.story({
  render: () => (
    <Menu>
      <MenuTrigger render={<Button variant="ghost" />}>Account</MenuTrigger>
      <MenuContent>
        <MenuLinkItem href="#profile" onClick={(event) => event.preventDefault()}>
          Your Profile
        </MenuLinkItem>
      </MenuContent>
    </Menu>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Account" }));
    const link = await screen.findByRole("menuitem", { name: "Your Profile" });
    await waitFor(() => expect(link).toBeVisible());
    await userEvent.click(link);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});

export const Default = meta.story({
  render: () => (
    <Menu>
      <MenuTrigger render={<Button variant="ghost" />}>Account</MenuTrigger>
      <MenuContent>
        <MenuGroup>
          <MenuGroupLabel>Signed in as Emma</MenuGroupLabel>
          <MenuLinkItem href="#profile" icon={<Icon icon={User} />}>
            Your Profile
          </MenuLinkItem>
          <MenuLinkItem href="#settings" icon={<Icon icon={Gear} />} shortcut={["mod", ","]}>
            Settings
          </MenuLinkItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem icon={<Icon icon={SignOut} />} tone="danger">
          Sign Out
        </MenuItem>
      </MenuContent>
    </Menu>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Account" }));
    await waitFor(() => expect(screen.getByRole("menu")).toBeVisible());
    await expect(screen.getByRole("menuitem", { name: /Settings/ })).toHaveAttribute(
      "href",
      "#settings",
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});

function ViewOptions() {
  const [columns, setColumns] = useState({ depot: true, driver: true, eta: false });
  const [sort, setSort] = useState("eta");
  return (
    <Menu>
      <MenuTrigger
        render={<Button variant="secondary" startIcon={<Icon icon={SlidersHorizontal} />} />}
      >
        View
      </MenuTrigger>
      <MenuContent>
        <MenuGroup>
          <MenuGroupLabel>Columns</MenuGroupLabel>
          <MenuCheckboxItem
            checked={columns.depot}
            onCheckedChange={(depot) => setColumns({ ...columns, depot })}
          >
            Depot
          </MenuCheckboxItem>
          <MenuCheckboxItem
            checked={columns.driver}
            onCheckedChange={(driver) => setColumns({ ...columns, driver })}
          >
            Driver
          </MenuCheckboxItem>
          <MenuCheckboxItem
            checked={columns.eta}
            onCheckedChange={(eta) => setColumns({ ...columns, eta })}
          >
            Arrival Time
          </MenuCheckboxItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuGroup>
          <MenuGroupLabel>Sort By</MenuGroupLabel>
          <MenuRadioGroup value={sort} onValueChange={setSort}>
            <MenuRadioItem value="eta">Arrival Time</MenuRadioItem>
            <MenuRadioItem value="depot">Depot</MenuRadioItem>
            <MenuRadioItem value="value">Load Value</MenuRadioItem>
          </MenuRadioGroup>
        </MenuGroup>
      </MenuContent>
    </Menu>
  );
}

export const CheckboxesAndRadios = meta.story({
  name: "Checkbox and radio items",
  render: () => <ViewOptions />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "View" }));
    const eta = await screen.findByRole("menuitemcheckbox", { name: "Arrival Time" });
    await expect(eta).toHaveAttribute("aria-checked", "false");
    await userEvent.click(eta);
    // Checkbox items keep the menu open, so several can be changed in a row.
    await expect(eta).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("menuitemradio", { name: "Depot" }));
    await expect(screen.getByRole("menuitemradio", { name: "Depot" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  },
});

export const Submenu = meta.story({
  render: () => (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>Report Actions</MenuTrigger>
      <MenuContent>
        <MenuItem icon={<Icon icon={Copy} />} shortcut={["mod", "d"]}>
          Duplicate
        </MenuItem>
        <MenuSubmenu>
          <MenuSubmenuTrigger icon={<Icon icon={Export} />}>Export As</MenuSubmenuTrigger>
          <MenuSubmenuContent>
            <MenuItem icon={<Icon icon={FilePdf} />}>PDF</MenuItem>
            <MenuItem icon={<Icon icon={FileCsv} />}>CSV</MenuItem>
            <MenuItem>Excel Workbook</MenuItem>
          </MenuSubmenuContent>
        </MenuSubmenu>
        <MenuSeparator />
        <MenuItem tone="danger">Delete Report</MenuItem>
      </MenuContent>
    </Menu>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Report Actions" }));
    await waitFor(() => expect(screen.getByRole("menu")).toBeVisible());
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowRight}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "CSV" })).toBeVisible());
  },
});
