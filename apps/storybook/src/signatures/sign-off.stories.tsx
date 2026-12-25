import { SignOff, type SignRecord } from "@vera-ui/signature";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled, wait } from "../layout/settled";
import { drawOn, scribble } from "./hand";

const save = async (record: SignRecord) => {
  await wait(300);
  return record;
};

const meta = preview.meta({
  title: "Signatures/Sign-Off",
  component: SignOff,
  parameters: { layout: "padded" },
  args: {
    title: "Laptop Agreement",
    statement:
      "I received a laptop (VW-004824) and a charger in working order. I will bring both back on my last day, and I will report loss or damage within one day.",
    defaultName: "Nicole Parker",
    onSign: save,
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
});

/** The words, a clear yes, the name and the mark. Nothing is checked for anybody. */
export const ToSign = meta.story({ args: { onDecline: save } });

/** When it is saved, the form turns into the record and the signature writes itself once. */
export const Signed = meta.story({
  play: async () => {
    drawOn(screen.getByRole("img", { name: /empty/ }), scribble);
    await userEvent.click(screen.getByRole("button", { name: "Sign" }));
    await expect(await screen.findByText("Check this to sign.")).toBeVisible();
    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(screen.getByRole("button", { name: "Sign" }));
    await waitFor(
      () => expect(screen.getByRole("article", { name: "Signed by Nicole Parker" })).toBeVisible(),
      { timeout: 3000 },
    );
    await settled();
    await wait(1500);
  },
});

/** Saying no is as easy as saying yes. The reason is kept. */
export const Declined = meta.story({
  args: {
    title: "Overtime for December",
    statement:
      "I agree to work four extra hours each Saturday in December, paid at one and a half times my rate.",
    onDecline: save,
  },
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Decline" }));
    await userEvent.click(await screen.findByRole("button", { name: "Decline to Sign" }));
    await waitFor(() => expect(screen.getByText("Say why in a few words.")).toBeVisible());
    await settled();
    await userEvent.type(screen.getByLabelText(/Why Not/), "I have classes on Saturdays.");
    await userEvent.click(screen.getByRole("button", { name: "Decline to Sign" }));
    await waitFor(() => expect(screen.getByText("I have classes on Saturdays.")).toBeVisible(), {
      timeout: 3000,
    });
    await settled();
  },
});

/** Everything that is still open is named at once, and the first one gets the cursor. */
export const Unfinished = meta.story({
  args: { defaultName: "", roleLabel: "Company" },
  play: async () => {
    drawOn(screen.getByRole("img", { name: /empty/ }), [
      [80, 100],
      [84, 100],
    ]);
    await userEvent.click(screen.getByRole("button", { name: "Sign" }));
    await expect(await screen.findByText(/very short for a signature/)).toBeVisible();
    await waitFor(() => expect(screen.getByRole("checkbox")).toHaveFocus());
    await settled();
  },
});

/** Not saved: the words say what to do, and nothing is lost. */
export const NotSaved = meta.story({
  args: { onSign: () => Promise.reject(new Error("offline")) },
  play: async () => {
    await userEvent.click(screen.getByRole("radio", { name: "Type" }));
    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(screen.getByRole("button", { name: "Sign" }));
    await expect(await screen.findByText("Not Saved")).toBeVisible();
    await settled();
  },
});
