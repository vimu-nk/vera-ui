import {
  ChartBar,
  FileText,
  Gear,
  Plus,
  Truck,
  User,
  UserPlus,
  UsersThree,
} from "@phosphor-icons/react";
import { Button, type CommandItem, CommandPalette, Kbd } from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const people = ["Samuel Kingsley", "Diana Foster", "Roger Bennett"].map((name) => ({
  id: name,
  label: name,
  icon: User,
}));

function Palette() {
  const [last, setLast] = useState("Nothing yet.");
  const [open, setOpen] = useState(false);
  const run = (label: string) => () => setLast(label);
  const items: CommandItem[] = [
    {
      id: "s4471",
      label: "Shipment 4471",
      group: "Recent",
      icon: Truck,
      hint: "Delayed",
      onSelect: run("Shipment 4471"),
    },
    {
      id: "pay-dec",
      label: "December Payroll",
      group: "Recent",
      icon: FileText,
      hint: "Draft",
      onSelect: run("December Payroll"),
    },
    {
      id: "new-ship",
      label: "New Shipment",
      group: "Actions",
      icon: Plus,
      shortcut: ["mod", "shift", "n"],
      keywords: ["create", "add"],
      onSelect: run("New Shipment"),
    },
    {
      id: "assign",
      label: "Assign Driver",
      group: "Actions",
      icon: UserPlus,
      children: people.map((p) => ({ ...p, onSelect: run(`Assigned ${p.label}`) })),
    },
    { id: "dash", label: "Dashboard", group: "Pages", icon: ChartBar, onSelect: run("Dashboard") },
    { id: "people", label: "People", group: "Pages", icon: UsersThree, onSelect: run("People") },
    {
      id: "settings",
      label: "Settings",
      group: "Pages",
      icon: Gear,
      shortcut: ["mod", ","],
      onSelect: run("Settings"),
    },
  ];
  return (
    <div className="flex flex-col items-center gap-3">
      <Button
        variant="secondary"
        onClick={() => setOpen(true)}
        endIcon={<Kbd keys={["mod", "k"]} />}
      >
        Search
      </Button>
      <output className="type-body-compact-01 text-text-secondary">Last: {last}</output>
      <CommandPalette items={items} open={open} onOpenChange={setOpen} />
    </div>
  );
}

const meta = preview.meta({
  title: "Overlays/Command Palette",
  component: CommandPalette,
});

export const Default = meta.story({
  render: () => <Palette />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.keyboard("{Control>}k{/Control}");
    const input = await screen.findByRole("combobox", { name: "Command Palette" });
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.type(input, "new sh");
    await waitFor(() => expect(screen.getByRole("option", { name: /New Shipment/ })).toBeVisible());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByText("Last: New Shipment")).toBeVisible());
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});

export const NestedStep = meta.story({
  name: "Nested step",
  render: () => <Palette />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Search/ }));
    const input = await screen.findByRole("combobox", { name: "Command Palette" });
    await userEvent.type(input, "assign");
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("option", { name: /Diana Foster/ })).toBeVisible());
    await userEvent.click(screen.getByRole("option", { name: /Diana Foster/ }));
    await waitFor(() => expect(canvas.getByText("Last: Assigned Diana Foster")).toBeVisible());
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});
