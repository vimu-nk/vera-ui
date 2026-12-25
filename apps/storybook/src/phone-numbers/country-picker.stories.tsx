import { CountryPicker } from "@vera-ui/phone";
import { Field, TextInput } from "@vera-ui/react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";

const meta = preview.meta({
  title: "Phone Numbers/Country Picker",
  component: CountryPicker,
  parameters: { layout: "padded" },
  args: { onValueChange: fn() },
});

/** Search by name, by two letters, or by other names people use, such as Holland. */
export const InAnAddress = meta.story({
  args: { defaultValue: "US", suggested: ["US", "CA", "GB"] },
  render: (args) => (
    <div className="grid max-w-xl gap-4 md:grid-cols-2">
      <Field label="City">
        <TextInput defaultValue="Albany" />
      </Field>
      <Field label="ZIP Code">
        <TextInput defaultValue="20000" width={8} />
      </Field>
      <Field label="Country">
        <CountryPicker {...args} />
      </Field>
    </div>
  ),
  play: async ({ args }) => {
    await userEvent.click(screen.getByRole("combobox", { name: "Country" }));
    const search = await screen.findByRole("combobox", { name: "Search Countries" });
    await waitFor(() => expect(search).toHaveFocus());
    await userEvent.type(search, "holl");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenCalledWith("NL");
    await waitFor(() =>
      expect(screen.getByRole("combobox", { name: "Country" })).toHaveTextContent("Netherlands"),
    );
    await settled();
  },
});

/** The open list, with the countries this company works with first. */
export const TheList = meta.story({
  args: { suggested: ["US", "CA", "GB"], dial: true, "aria-label": "Country" },
  render: (args) => (
    <div className="h-96 max-w-72">
      <CountryPicker {...args} />
    </div>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("combobox", { name: "Country" }));
    await waitFor(() => expect(screen.getByRole("group", { name: "Suggested" })).toBeVisible());
    await settled();
  },
});

/** With dialing codes, 44 finds the United Kingdom and 1 finds every country that shares it. */
export const ByDialingCode = meta.story({
  args: { dial: true, "aria-label": "Country" },
  render: (args) => (
    <div className="h-96 max-w-72">
      <CountryPicker {...args} />
    </div>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("combobox", { name: "Country" }));
    await userEvent.type(await screen.findByRole("combobox", { name: "Search Countries" }), "+44");
    await waitFor(() =>
      expect(screen.getAllByRole("option")[0]).toHaveTextContent("United Kingdom"),
    );
    await settled();
  },
});

/** Only the countries you serve, and a search that finds nothing. */
export const OnlySome = meta.story({
  args: { countries: ["US", "CA", "GB", "IE"], "aria-label": "Delivery Country" },
  render: (args) => (
    <div className="h-56 max-w-72">
      <CountryPicker {...args} />
    </div>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("combobox", { name: "Delivery Country" }));
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(4));
    await userEvent.type(await screen.findByRole("combobox", { name: "Search Countries" }), "peru");
    await expect(await screen.findByText("No country matches “peru”.")).toBeInTheDocument();
    await settled();
  },
});
