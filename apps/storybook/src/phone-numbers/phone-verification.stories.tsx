import { PhoneVerification } from "@vera-ui/phone";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled, wait } from "../layout/settled";

const meta = preview.meta({
  title: "Phone Numbers/Phone Verification",
  component: PhoneVerification,
  parameters: { layout: "padded" },
  args: {
    defaultCountry: "US",
    description: "We only use it to sign you in.",
    ways: ["text", "call"],
    onSend: fn(() => wait(300)),
    onCheck: async (_: string, code: string) => {
      await wait(300);
      return code === "482913";
    },
    onVerified: fn(),
  },
});

const type = async () => {
  await userEvent.type(screen.getByRole("textbox", { name: "Mobile Number" }), "(212) 555-0123");
  await userEvent.click(screen.getByRole("button", { name: "Text Me a Code" }));
  return waitFor(() => screen.getByRole("textbox", { name: "Code" }), { timeout: 3000 });
};

/** Type a number, get a code, type the code. In this example the code is 482 913. */
export const Default = meta.story({});

/** The code has been sent. People can ask for a new one after a short wait. */
export const WaitingForTheCode = meta.story({
  play: async ({ args }) => {
    await type();
    await expect(args.onSend).toHaveBeenCalledWith("+12125550123", "text");
    await waitFor(() => expect(screen.getByText(/You can ask again in 0:/)).toBeVisible());
    await settled();
  },
});

/** Change stands right after the number and leads back to it. */
export const WrongNumber = meta.story({
  play: async () => {
    await type();
    await userEvent.click(screen.getByRole("button", { name: "Change Number" }));
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Mobile Number" })).toHaveFocus(),
    );
    await settled();
  },
});

/** A wrong code empties the boxes and says what to do. */
export const WrongCode = meta.story({
  play: async () => {
    const first = await type();
    await waitFor(() => expect(first).toHaveFocus());
    await userEvent.keyboard("111111");
    await expect(
      await screen.findByText(/That code isn't right/, {}, { timeout: 3000 }),
    ).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Code" })).toHaveFocus());
    await settled();
  },
});

/** No wait in this one, so both ways to send again are there. */
export const SendAgain = meta.story({
  args: { wait: 0 },
  play: async ({ args }) => {
    await type();
    await userEvent.click(screen.getByRole("button", { name: "Call Me Instead" }));
    await waitFor(() => expect(args.onSend).toHaveBeenLastCalledWith("+12125550123", "call"));
    await expect(await screen.findByText(/We are calling/)).toBeInTheDocument();
    await settled();
  },
});

/** Done. The number stays, with a way to change it. */
export const Verified = meta.story({
  play: async ({ args }) => {
    const first = await type();
    await waitFor(() => expect(first).toHaveFocus());
    await userEvent.keyboard("482913");
    await waitFor(() => expect(args.onVerified).toHaveBeenCalledWith("+12125550123"), {
      timeout: 3000,
    });
    await waitFor(() => expect(screen.getByRole("button", { name: "Change" })).toBeVisible());
    await settled();
  },
});
