import { Lifebuoy, UserCircle } from "@phosphor-icons/react";
import {
  AccountMenu,
  type AccountMenuProps,
  type DensityChoice,
  Icon,
  MenuItem,
  type ThemeChoice,
} from "@vera-ui/react";
import { useState } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Navigation/Account Menu",
  component: AccountMenu,
});

const onSignOut = fn();

function Demo(props: Partial<AccountMenuProps>) {
  const [theme, setTheme] = useState<ThemeChoice>("system");
  const [density, setDensity] = useState<DensityChoice>("default");
  return (
    <AccountMenu
      name="Nicole Parker"
      email="nicole@example.com"
      theme={theme}
      onThemeChange={setTheme}
      density={density}
      onDensityChange={setDensity}
      onSignOut={onSignOut}
      {...props}
    >
      <MenuItem icon={<Icon icon={UserCircle} />}>Your Profile</MenuItem>
      <MenuItem icon={<Icon icon={Lifebuoy} />}>Help and Support</MenuItem>
    </AccountMenu>
  );
}

/** Profile, theme, density, and Sign Out in red. */
export const Default = meta.story({
  render: () => <Demo />,
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Account: Nicole Parker" }));
    const theme = await screen.findByRole("menuitem", { name: /Theme/ });
    await userEvent.click(theme);
    await userEvent.click(await screen.findByRole("menuitemradio", { name: "Dark" }));
    await expect(theme).toHaveTextContent("Dark");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menuitemradio")).not.toBeInTheDocument());
    if (!screen.queryByRole("menu")) {
      await userEvent.click(screen.getByRole("button", { name: "Account: Nicole Parker" }));
    }
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Sign Out" })).toBeVisible());
  },
});

/** With the name, for the foot of a Side Navigation. */
export const Row = meta.story({
  render: () => (
    <div className="w-56">
      <Demo variant="row" />
    </div>
  ),
});
