import { Field, Select } from "@vera-ui/react";
import { useState } from "react";
import { expect, fn, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { bays, departments } from "./data";

const meta = preview.meta({
  title: "Forms/Select",
  component: Select,
  args: { items: departments, placeholder: "Choose a Department", onValueChange: fn() },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (args) => (
    <div className="w-72">
      <Field label="Department">
        <Select {...args} />
      </Field>
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const trigger = canvas.getByRole("combobox", { name: "Department" });
    await userEvent.click(trigger);
    await waitFor(() => expect(screen.getByRole("listbox")).toBeVisible());
    await userEvent.click(screen.getByRole("option", { name: "Operations" }));
    await expect(args.onValueChange).toHaveBeenCalledWith("operations");
    await waitFor(() => expect(trigger).toHaveTextContent("Operations"));
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  },
});

export const Grouped = meta.story({
  args: { items: bays, placeholder: "Choose a Bay" },
  render: (args) => (
    <div className="w-72">
      <Field label="Service Bay" description="Heavy vehicles need a bay with a lift.">
        <Select {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Service Bay" }));
    await waitFor(() => expect(screen.getByRole("group", { name: "Albany Depot" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  },
});

export const Multiple = meta.story({
  args: { multiple: true, defaultValue: ["finance", "operations"], placeholder: "All Departments" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: "Department" })).toHaveTextContent(
      "Finance+1",
    );
  },
});

/**
 * Give an option a `tone` when its color means something, such as Paid or Overdue, or a `color`
 * when it only tells categories apart. It looks the same in the list and once chosen.
 */
export const ColoredOptions = meta.story({
  render: () => (
    <div className="flex w-72 flex-col gap-6">
      <Field label="Shift">
        <Select
          defaultValue="night"
          items={[
            { value: "day", label: "Day", color: "yellow" },
            { value: "evening", label: "Evening", color: "orange" },
            { value: "night", label: "Night", color: "purple" },
          ]}
        />
      </Field>
      <Field label="Status">
        <Select
          defaultValue="sent"
          items={[
            { value: "draft", label: "Draft", tone: "neutral" },
            { value: "sent", label: "Sent", tone: "info" },
            { value: "overdue", label: "Overdue", tone: "danger" },
            { value: "paid", label: "Paid", tone: "success" },
          ]}
        />
      </Field>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("combobox", { name: "Status" });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("option", { name: "Overdue" }));
    await waitFor(() => expect(trigger).toHaveTextContent("Overdue"));
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  },
});

type Role = "admin" | "teacher";
const roles: { value: Role; label: string }[] = [
  { value: "admin", label: "Admin" },
  { value: "teacher", label: "Teacher" },
];
function Roles() {
  // No casts: the value has the type of the options, and is a list only with `multiple`.
  const [one, setOne] = useState<Role | null>("teacher");
  const [several, setSeveral] = useState<Role[]>(["admin"]);
  return (
    <div className="flex w-72 flex-col gap-6">
      <Field label="Main Role">
        <Select items={roles} value={one} onValueChange={setOne} />
      </Field>
      <Field label="All Roles">
        <Select items={roles} multiple value={several} onValueChange={setSeveral} />
      </Field>
    </div>
  );
}
export const TypedValues = meta.story({
  render: () => <Roles />,
  play: async ({ canvas, userEvent }) => {
    const all = canvas.getByRole("combobox", { name: "All Roles" });
    await userEvent.click(all);
    await userEvent.click(await screen.findByRole("option", { name: "Teacher" }));
    await waitFor(() => expect(all).toHaveTextContent("Admin+1"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  },
});

export const States = meta.story({
  render: () => (
    <div className="flex w-72 flex-col gap-6">
      <Field label="Disabled">
        <Select items={departments} disabled defaultValue="finance" />
      </Field>
      <Field label="Invalid" error="Choose a department.">
        <Select items={departments} placeholder="Choose a Department" />
      </Field>
      <Select size="sm" items={departments} aria-label="Small select" defaultValue="people" />
      <Select size="lg" items={departments} aria-label="Large select" defaultValue="people" />
    </div>
  ),
});
