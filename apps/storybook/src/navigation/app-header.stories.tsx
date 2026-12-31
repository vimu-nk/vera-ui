import { Bell, Plus, Question, UserCircle } from "@phosphor-icons/react";
import {
  AccountMenu,
  AppHeader,
  AppHeaderAction,
  CommandPalette,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { VeraMark } from "./data";

const meta = preview.meta({
  title: "Navigation/App Header",
  component: AppHeader,
  parameters: { layout: "fullscreen" },
});

function Demo({ environment }: { environment?: { label: string; tone?: "warning" | "info" } }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-80 bg-background">
      <AppHeader
        logo={<VeraMark />}
        product="Vera People"
        environment={environment}
        search={{ onOpen: () => setOpen(true) }}
        actions={
          <>
            <Menu>
              <MenuTrigger render={<AppHeaderAction icon={Plus} label="Create" />} />
              <MenuContent align="end">
                <MenuItem>New Employee</MenuItem>
                <MenuItem>New Invoice</MenuItem>
              </MenuContent>
            </Menu>
            <AppHeaderAction icon={Question} label="Help" className="max-md:hidden" />
            <AppHeaderAction icon={Bell} label="Notifications" count={12} countLabel="unread" />
          </>
        }
        account={
          <AccountMenu name="Nicole Parker" email="nicole@example.com" onSignOut={() => {}}>
            <MenuItem icon={<Icon icon={UserCircle} />}>Your Profile</MenuItem>
          </AccountMenu>
        }
      />
      <main id="main" className="p-6 type-body-01 text-text-secondary">
        Press Tab once: a Skip to Content link appears. Ctrl K opens the search.
      </main>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        items={[
          { id: "a", label: "Employees", group: "Pages" },
          { id: "b", label: "New Invoice", group: "Actions" },
        ]}
      />
    </div>
  );
}

/** The surface of the Side Navigation: product, search, a few actions, and the account. */
export const Default = meta.story({
  render: () => <Demo />,
  play: async () => {
    // A dot for the eyes, the number for the ears.
    await expect(screen.getByRole("button", { name: /12 unread/ })).toBeVisible();
    await userEvent.tab();
    const skip = screen.getByRole("link", { name: "Skip to Content" });
    await expect(skip).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(screen.getByRole("main")).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: /Search or Jump To/ }));
    await expect(await screen.findByRole("dialog")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
});

/** A label and a line along the header mark a copy of the app that is not the real one. */
export const TestEnvironment = meta.story({
  render: () => <Demo environment={{ label: "Test" }} />,
  play: async () => {
    await expect(screen.getByText("Test")).toBeVisible();
  },
});

/** A calmer color for training and demo copies. */
export const TrainingEnvironment = meta.story({
  render: () => <Demo environment={{ label: "Training", tone: "info" }} />,
});

/** Black in both themes, for an app that wants it. */
export const Dark = meta.story({
  render: () => (
    <>
      <AppHeader product="Vera People" theme="dark" search={{ onOpen: () => {} }} />
      <div data-testid="ink" className="bg-black" />
    </>
  ),
  play: async () => {
    const colorOf = (el: HTMLElement) => getComputedStyle(el).backgroundColor;
    await expect(colorOf(screen.getByRole("banner"))).toBe(colorOf(screen.getByTestId("ink")));
  },
});
