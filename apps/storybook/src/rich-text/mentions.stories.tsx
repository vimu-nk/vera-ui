import { MessageBox, type RichMessage } from "@vera-ui/editor";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled, wait } from "../layout/settled";
import { people, sources } from "./data";

const meta = preview.meta({
  title: "Rich Text/Mentions",
  component: MessageBox,
  parameters: { layout: "padded" },
  args: { onSend: fn(), mentions: sources },
  decorators: [
    (Story) => (
      <div className="h-80 max-w-xl">
        <Story />
      </div>
    ),
  ],
});

const box = () => screen.findByRole("textbox", { name: "Message" });

/** @ opens the people. The arrow keys move, Enter chooses, Escape closes. */
export const People = meta.story({
  play: async () => {
    await userEvent.click(await box());
    await userEvent.keyboard("Please ask @");
    await waitFor(() => expect(screen.getByRole("listbox", { name: "People" })).toBeVisible());
    await userEvent.keyboard("{ArrowDown}");
    await expect(screen.getByRole("option", { name: /Marcus Oakley/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect((await box()).getAttribute("aria-activedescendant")).toBe(
      screen.getByRole("option", { name: /Marcus Oakley/ }).id,
    );
    await settled();
  },
});

/** # opens the records. Search finds the number and the company. */
export const Records = meta.story({
  play: async ({ args }) => {
    await userEvent.click(await box());
    await userEvent.keyboard("Did they pay #harb");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
    await userEvent.keyboard("{Enter}or not?");
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    const sent = (args.onSend as unknown as { mock: { lastCall: [RichMessage] } }).mock.lastCall[0];
    await expect(sent.plain).toBe("Did they pay #INV-2091 or not?");
    await expect(sent.mentions).toEqual([
      { id: "inv-2091", label: "INV-2091", trigger: "#", href: undefined },
    ]);
    await settled();
  },
});

/** The people come from your server, one search at a time. */
export const FromTheServer = meta.story({
  args: {
    mentions: [
      {
        trigger: "@",
        label: "People",
        items: async (query) => {
          await wait(500);
          return people.filter(({ label }) => label.toLowerCase().includes(query.toLowerCase()));
        },
      },
    ],
  },
  play: async () => {
    await userEvent.click(await box());
    await userEvent.keyboard("@ra");
    await expect(await screen.findByText("Searching…")).toBeInTheDocument();
    await expect(
      await screen.findByRole("option", { name: /Penny Ramsey/ }, { timeout: 3000 }),
    ).toBeInTheDocument();
    await settled();
  },
});

/** An email address or a sign on its own opens nothing that stays in the way. */
export const OrdinaryWords = meta.story({
  play: async () => {
    await userEvent.click(await box());
    await userEvent.keyboard("Write to help@example.com or meet @ the gate at noon");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    await settled();
  },
});
