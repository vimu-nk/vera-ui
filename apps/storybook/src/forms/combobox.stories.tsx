import { Combobox, Field } from "@vera-ui/react";
import { useState } from "react";
import { expect, fn, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { bays, people, subjects } from "./data";

const meta = preview.meta({
  title: "Forms/Combobox",
  component: Combobox,
  args: { items: people, placeholder: "Type a name", onValueChange: fn() },
  render: (args) => (
    <div className="w-80">
      <Field label="Assign To">
        <Combobox {...args} />
      </Field>
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("combobox", { name: "Assign To" });
    await userEvent.type(input, "shaw");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(2));
    await userEvent.click(screen.getByRole("option", { name: "Gabriel Shaw" }));
    await expect(args.onValueChange).toHaveBeenCalledWith("gabriel-shaw");
    await expect(input).toHaveValue("Gabriel Shaw");
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  },
});

export const NoMatches = meta.story({
  name: "No matches",
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox", { name: "Assign To" }), "zzz");
    await waitFor(() => expect(screen.getByText("No matches.")).toBeVisible());
  },
});

export const Multiple = meta.story({
  args: {
    items: subjects,
    multiple: true,
    defaultValue: ["math", "physics"],
    placeholder: "Add a subject",
  },
  render: (args) => (
    <div className="w-96">
      <Field label="Exam Subjects">
        <Combobox {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Remove Physics" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["math"]);
  },
});

export const Grouped = meta.story({
  args: { items: bays, placeholder: "Find a bay" },
  render: (args) => (
    <div className="w-80">
      <Field label="Service Bay">
        <Combobox {...args} />
      </Field>
    </div>
  ),
});

/** A server search: the field shows a spinner while results load. */
function AsyncExample() {
  const [items, setItems] = useState(people.slice(0, 0));
  const [loading, setLoading] = useState(false);
  return (
    <div className="w-80">
      <Field label="Find Employee" description="Searches all 4,200 employees.">
        <Combobox
          items={items}
          filter={null}
          loading={loading}
          placeholder="Start typing a name"
          onInputValueChange={(query) => {
            if (!query) {
              setItems([]);
              return;
            }
            setLoading(true);
            window.setTimeout(() => {
              setItems(people.filter((p) => p.label.toLowerCase().includes(query.toLowerCase())));
              setLoading(false);
            }, 600);
          }}
        />
      </Field>
    </div>
  );
}

export const Async = meta.story({
  name: "Server search",
  render: () => <AsyncExample />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox", { name: "Find Employee" }), "pr");
    await waitFor(() => expect(screen.getByRole("option", { name: "Penny Nash" })).toBeVisible(), {
      timeout: 3000,
    });
  },
});

export const OneRow = meta.story({
  name: "Chips in one row",
  args: {
    multiple: true,
    items: [
      { value: "grace", label: "Grace Oakley" },
      { value: "tom", label: "Tom Beckett" },
    ],
    defaultValue: ["grace", "tom"],
  },
  play: async ({ canvas }) => {
    if (!CSS.supports("field-sizing", "content")) return;
    // The place to type once took a row of its own, below the chips.
    const chip = canvas.getByText("Grace Oakley").getBoundingClientRect();
    const input = canvas.getByRole("combobox", { name: "Assign To" }).getBoundingClientRect();
    await expect(Math.abs(input.top - chip.top)).toBeLessThan(2);
  },
});
