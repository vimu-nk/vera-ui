import { Plus } from "@phosphor-icons/react";
import { Icon, WorkspaceSwitcher, type WorkspaceSwitcherProps } from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { manyWorkspaces, workspaces } from "./data";

const meta = preview.meta({
  title: "Navigation/Workspace Switcher",
  component: WorkspaceSwitcher,
});

function Demo(props: Omit<WorkspaceSwitcherProps, "value" | "onValueChange">) {
  const [value, setValue] = useState(props.workspaces[0]?.id ?? "");
  return (
    <div className="w-60">
      <WorkspaceSwitcher {...props} value={value} onValueChange={setValue} />
    </div>
  );
}

/** A short list opens as a menu. */
export const Default = meta.story({
  render: () => (
    <Demo
      label="Company"
      workspaces={workspaces}
      actions={[{ label: "Add Company", icon: <Icon icon={Plus} />, onClick: () => {} }]}
    />
  ),
  play: async () => {
    const trigger = screen.getByRole("button", { name: /Company: Lansdowne Traders/ });
    // Two lines of text have the same space above them as the logo has beside it.
    const box = trigger.getBoundingClientRect();
    const logo = trigger.querySelector("[aria-hidden]")?.getBoundingClientRect() as DOMRect;
    await expect(box.height).toBe(52);
    await expect(logo.top - box.top).toBeCloseTo(logo.left - box.left, 0);
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("menuitem", { name: /Southern Motors/ }));
    await expect(trigger).toHaveAccessibleName(/Southern Motors/);
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  },
});

/** A long list gets a search box and headings. */
export const WithSearch = meta.story({
  render: () => <Demo label="Site" workspaces={manyWorkspaces} />,
  play: async () => {
    const trigger = screen.getByRole("combobox", { name: /New York Branch/ });
    await userEvent.click(trigger);
    const box = await screen.findByRole("combobox", { name: "Find a Site" });
    await userEvent.type(box, "bridgep");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(trigger).toHaveTextContent("Bridgeport Plant"));
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    await userEvent.click(trigger);
    await waitFor(() => expect(screen.getByRole("option", { name: /Albany/ })).toBeVisible());
  },
});

/** Only the logo, as on a folded Side Navigation. */
export const Compact = meta.story({
  render: () => <Demo label="Company" workspaces={workspaces} compact />,
});
