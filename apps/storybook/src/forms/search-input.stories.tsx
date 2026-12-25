import { SearchInput } from "@vera-ui/react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Forms/Search Input",
  component: SearchInput,
  args: { onSearch: fn(), placeholder: "Search employees, invoices, vehicles" },
  render: (args) => (
    <div className="w-96">
      <SearchInput {...args} />
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("searchbox", { name: "Search" });
    await userEvent.type(input, "INV-2291{enter}");
    await expect(args.onSearch).toHaveBeenCalledWith("INV-2291");
    await userEvent.keyboard("{Escape}");
    await expect(input).toHaveValue("");
  },
});

export const WithShortcut = meta.story({
  name: "With shortcut",
  args: { shortcut: ["/"] },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("searchbox", { name: "Search" });
    await expect(input).toHaveAttribute("aria-keyshortcuts", "/");
    await userEvent.click(canvas.getByText("Press / anywhere to search."));
    await userEvent.keyboard("/");
    await expect(input).toHaveFocus();
  },
  render: (args) => (
    <div className="flex w-96 flex-col gap-2">
      <SearchInput {...args} />
      <p className="type-helper-01 text-text-secondary">Press / anywhere to search.</p>
    </div>
  ),
});

export const Sizes = meta.story({
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <SearchInput size="sm" aria-label="Filter rows" placeholder="Filter rows" />
      <SearchInput size="md" />
      <SearchInput size="lg" shortcut={["mod", "k"]} />
    </div>
  ),
});
