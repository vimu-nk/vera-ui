import { PhoneNumber } from "@vera-ui/phone";
import { Card, KeyValueList, Person } from "@vera-ui/react";
import { expect, fn, screen, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";

const meta = preview.meta({
  title: "Phone Numbers/Phone Number",
  component: PhoneNumber,
  parameters: { layout: "padded" },
  args: { value: "+12125550123", home: "US" },
});

/** Press it to call. Copy gives the number with its country code. */
export const Default = meta.story({
  play: async () => {
    const link = screen.getByRole("link", { name: "Call (212) 555-0123" });
    await expect(link).toHaveAttribute("href", "tel:+12125550123");
    await expect(screen.getByRole("button", { name: "Copy Number" })).toBeVisible();
  },
});

/** Your own country is written the local way, others with their code. */
export const HomeAndAbroad = meta.story({
  render: () => (
    <div className="flex flex-col items-start gap-2">
      <PhoneNumber value="+13125550123;ext=204" label="Office" home="US" icon />
      <PhoneNumber value="+442079460134" label="Agent in London" home="US" icon />
      <PhoneNumber value="+4930901820" label="Buyer in Berlin" home="US" icon />
      <PhoneNumber value="+12125550123" label="Always International" format="international" icon />
      <PhoneNumber value="Ask at reception" label="After 6 PM" icon />
    </div>
  ),
});

/** On a supplier's card. */
export const OnARecord = meta.story({
  render: () => (
    <Card title="Lansdowne Timber Supplies" className="max-w-md">
      <KeyValueList
        items={[
          { label: "Contact", value: <Person name="Diana Weatherby" /> },
          { label: "Mobile", value: <PhoneNumber value="+12125550123" home="US" /> },
          { label: "Office", value: <PhoneNumber value="+13125550123;ext=204" home="US" /> },
          { label: "Fax", value: <PhoneNumber value="+13125550124" home="US" call={false} /> },
        ]}
      />
    </Card>
  ),
});

/** Calls from the browser: the number is a button and your app does the rest. */
export const CallFromTheApp = meta.story({
  args: { onCall: fn(), label: "Mobile" },
  play: async ({ args }) => {
    await userEvent.click(screen.getByRole("button", { name: "Call (212) 555-0123" }));
    await expect(args.onCall).toHaveBeenCalledWith("+12125550123");
    await settled();
  },
});
