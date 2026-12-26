import { CountryPicker, PhoneInput } from "@vera-ui/phone";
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

/**
 * Three looks: letters, flags, or both. Flags are downloaded only when a part shows them, so apps
 * with letters stay as light as they were.
 */
export const LettersOrFlags = meta.story({
  render: () => (
    <div className="grid h-[28rem] max-w-3xl content-start gap-4 md:grid-cols-3">
      {(["letters", "flag", "both"] as const).map((mark) => (
        <div key={mark} data-testid={mark} className="flex flex-col gap-4">
          <Field label={{ letters: "With Letters", flag: "With Flags", both: "With Both" }[mark]}>
            <CountryPicker defaultValue="JP" suggested={["US", "CA", "GB"]} mark={mark} />
          </Field>
          <Field label="Mobile Number">
            <PhoneInput defaultCountry="US" mark={mark} />
          </Field>
        </div>
      ))}
    </div>
  ),
  play: async () => {
    // The flag drawings sit in a span of their own; other icons are in an Icon.
    const flags = (look: string) =>
      screen.getByTestId(look).querySelectorAll("[aria-hidden=true] > span > svg");
    // They are a file of their own, which can take a while the first time.
    await waitFor(() => expect(flags("flag")).toHaveLength(2), { timeout: 10_000 });
    await expect(flags("both")).toHaveLength(2);
    await expect(flags("letters")).toHaveLength(0);
    await expect(screen.getByTestId("letters")).toHaveTextContent("JP");
    await expect(screen.getByTestId("flag")).not.toHaveTextContent("JP");
    await expect(screen.getByTestId("both")).toHaveTextContent("JP");
    await userEvent.click(screen.getByRole("combobox", { name: "With Both" }));
    await waitFor(() => expect(screen.getByRole("option", { name: /Canada/ })).toBeVisible());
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
