import { SignedRecord } from "@vera-ui/signature";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { madeUp } from "./hand";

const record = {
  signature: madeUp(),
  name: "Roger Shaw",
  role: "Store Keeper, Lansdowne Traders",
  signedAt: "2026-12-23T09:42:00-05:00",
  statement:
    "I received 33 of 34 pieces of order PO-2281 in good order. One desk lamp was missing.",
};

const meta = preview.meta({
  title: "Signatures/Signed Record",
  component: SignedRecord,
  parameters: { layout: "padded" },
  args: { record, timeZone: "America/New_York", facts: [{ label: "Order", value: "PO-2281" }] },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
});

/** The mark on its line, the name in print, the exact time with its offset, and the words. */
export const Full = meta.story({
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "What Was Agreed" }));
    await waitFor(() => expect(screen.getByText(/33 of 34 pieces/)).toBeVisible());
    await settled();
  },
});

const others = [
  record,
  {
    ...record,
    name: "Nicole Parker",
    role: "Transport",
    signature: { kind: "typed", name: "Nicole Parker" } as const,
    signedAt: "2026-12-22T11:05:00-05:00",
  },
  {
    ...record,
    name: "Kevin Foster",
    role: "Finance",
    signature: undefined,
    declined: true,
    reason: "The invoice shows another amount.",
    signedAt: "2026-12-21T06:30:00-05:00",
  },
];

/** One line each, for a document that several people sign. */
export const Several = meta.story({
  name: "Several on One Document",
  render: () => (
    <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle-01 rounded-container border border-border-subtle-01 bg-layer-01 p-0">
      {others.map((each) => (
        <li key={each.name} className="px-4 py-3">
          <SignedRecord record={each} variant="compact" timeZone="America/New_York" />
        </li>
      ))}
    </ul>
  ),
});
