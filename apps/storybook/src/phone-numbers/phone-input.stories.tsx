import { PhoneInput, type PhoneReading } from "@vera-ui/phone";
import { Button, Field, Form, TextInput } from "@vera-ui/react";
import { useState } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";

const meta = preview.meta({
  title: "Phone Numbers/Phone Input",
  component: PhoneInput,
  parameters: { layout: "padded" },
  args: { defaultCountry: "US", onValueChange: fn() },
});

const box = (name: string | RegExp = "Mobile Number") =>
  screen.getByRole<HTMLInputElement>("textbox", { name });

/** How the number was understood. People see a check mark, and screen readers hear the number. */
const understood = (words: string) =>
  waitFor(() => expect(screen.getByRole("textbox")).toHaveAccessibleDescription(new RegExp(words)));

/** The text stays as typed. A check mark says that it was understood. */
export const Default = meta.story({
  render: (args) => (
    <Field
      label="Mobile Number"
      description="The driver calls this number on the day."
      className="max-w-sm"
    >
      <PhoneInput {...args} />
    </Field>
  ),
  play: async ({ args }) => {
    await userEvent.type(box(), "212.555.0123");
    await expect(box()).toHaveValue("212.555.0123");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(
      "+12125550123",
      expect.objectContaining({ country: "US", problem: null }),
    );
    await understood("\\+1 212 555 0123, United States");
    await settled();
  },
});

/** A pasted number brings its own country, so the letters change with it. */
export const PastedFromAbroad = meta.story({
  render: (args) => (
    <Field label="Mobile Number" className="max-w-sm">
      <PhoneInput {...args} />
    </Field>
  ),
  play: async () => {
    await userEvent.click(box());
    await userEvent.paste("+44 (0)7400 123456");
    await expect(box()).toHaveValue("+44 (0)7400 123456");
    await expect(
      screen.getByRole("combobox", { name: "Country: United Kingdom, +44" }),
    ).toBeInTheDocument();
    await understood("\\+44 7400 123456, United Kingdom");
    await settled();
  },
});

/** Nothing is said while people type. When they leave the box, one sentence says what is wrong. */
export const TooShort = meta.story({
  render: (args) => (
    <Field label="Mobile Number" className="max-w-sm">
      <PhoneInput {...args} />
    </Field>
  ),
  play: async () => {
    await userEvent.type(box(), "212 55");
    await expect(screen.queryByText(/too short/)).not.toBeInTheDocument();
    await userEvent.tab();
    await expect(
      await screen.findByText("This number is too short for the United States."),
    ).toBeInTheDocument();
    await settled();
  },
});

/** Choosing another country reads the same digits again. */
export const ChangeTheCountry = meta.story({
  args: { suggested: ["US", "AU", "GB"] },
  render: (args) => (
    <Field label="Mobile Number" className="max-w-sm">
      <PhoneInput {...args} />
    </Field>
  ),
  play: async ({ args }) => {
    await userEvent.type(box(), "0491 570 156");
    await userEvent.click(screen.getByRole("combobox", { name: /Country: United States/ }));
    await userEvent.type(await screen.findByRole("combobox", { name: "Search Countries" }), "61");
    await userEvent.click(await screen.findByRole("option", { name: /Australia/ }));
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith("+61491570156", expect.anything()),
    );
    await waitFor(() => expect(box()).toHaveFocus());
    await understood("\\+61 491 570 156, Australia");
    await settled();
  },
});

/** Office numbers often have an extension. It stands in the same box and is stored with it. */
export const WithExtension = meta.story({
  args: { withExtension: true, defaultValue: "+13125550123;ext=204" },
  render: (args) => (
    <Field label="Office Number" className="max-w-md">
      <PhoneInput {...args} />
    </Field>
  ),
  play: async ({ args }) => {
    const extension = screen.getByRole("textbox", { name: "Extension" });
    await expect(extension).toHaveValue("204");
    await userEvent.clear(extension);
    await userEvent.type(extension, "318");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(
      "+13125550123;ext=318",
      expect.anything(),
    );
    await settled();
  },
});

/** Only the countries you can call, with your own sentence when it is another one. */
export const OnlySomeCountries = meta.story({
  args: { countries: ["US", "CA"] },
  render: (args) => (
    <Field label="Emergency Contact" className="max-w-sm">
      <PhoneInput {...args} />
    </Field>
  ),
  play: async ({ args }) => {
    await userEvent.type(box("Emergency Contact"), "+44 20 7946 0134");
    await userEvent.tab();
    await expect(
      await screen.findByText("Numbers from this country can't be used here: United Kingdom."),
    ).toBeInTheDocument();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("", expect.anything());
    await settled();
  },
});

/** In a form: the hidden field holds the number to store. */
export const InAForm = meta.story({
  args: { required: true, name: "phone" },
  render: function Render(args) {
    const [saved, setSaved] = useState<string>();
    const [, setReading] = useState<PhoneReading | null>(null);
    return (
      <Form
        className="flex max-w-sm flex-col items-start gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(String(new FormData(event.currentTarget).get("phone")));
        }}
      >
        <Field label="Contact Person" required className="w-full">
          <TextInput defaultValue="Isabel Fleming" />
        </Field>
        <Field label="Mobile Number" required className="w-full">
          <PhoneInput {...args} onValueChange={(_, reading) => setReading(reading)} />
        </Field>
        <Button type="submit">Save Contact</Button>
        {saved && <p className="type-body-01 text-text-primary">Saved as {saved}.</p>}
      </Form>
    );
  },
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Save Contact" }));
    await expect((await screen.findAllByText("Mobile Number is required.")).length).toBeGreaterThan(
      0,
    );
    // The box was once empty after typing, on GitHub only. This says when the text went.
    const number = box(/Mobile Number/);
    const seen: string[] = [];
    const note = (event: Event) => {
      const target = event.target as HTMLInputElement;
      const name = target.getAttribute("aria-label") ?? target.type ?? target.tagName;
      seen.push(`${event.type} ${name} "${target.value ?? ""}"`);
    };
    const watched = ["focusin", "focusout", "input"];
    for (const type of watched) document.addEventListener(type, note, true);
    await userEvent.type(number, "212-555-0123");
    for (const type of watched) document.removeEventListener(type, note, true);
    await expect({
      typed: box(/Mobile Number/).value.replace(/\D/g, ""),
      sameBox: box(/Mobile Number/) === number,
      seen,
    }).toMatchObject({ typed: "2125550123" });
    await userEvent.click(screen.getByRole("button", { name: "Save Contact" }));
    await expect(await screen.findByText("Saved as +12125550123.")).toBeInTheDocument();
    await settled();
  },
});

/** Sizes, switched off and read only. */
export const SizesAndStates = meta.story({
  render: () => (
    <div className="flex max-w-xs flex-col gap-4">
      <PhoneInput size="sm" aria-label="Small" defaultValue="+12125550123" showReading={false} />
      <PhoneInput aria-label="Medium" defaultValue="+12125550123" showReading={false} />
      <PhoneInput size="lg" aria-label="Large" defaultValue="+12125550123" showReading={false} />
      <PhoneInput aria-label="Off" defaultValue="+12125550123" disabled showReading={false} />
      <PhoneInput aria-label="Read only" defaultValue="+12125550123" readOnly showReading={false} />
    </div>
  ),
});
