import { RichTextView, toPlainText } from "@vera-ui/editor/view";
import { Card } from "@vera-ui/react";
import { expect, screen, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { at, details, doc, inv, linked, notice, p } from "./data";

const meta = preview.meta({
  title: "Rich Text/Rich Text View",
  component: RichTextView,
  parameters: { layout: "padded" },
  args: { value: notice },
});

/** The saved text, drawn without loading the editor. */
export const Default = meta.story({ args: { mentionDetails: details } });

/** Small, inside a card, with headings one level lower so they fit under the title. */
export const InACard = meta.story({
  args: { size: "sm", headingLevel: 3 },
  render: (args) => (
    <Card title="Notice Board" className="max-w-lg">
      <RichTextView {...args} />
    </Card>
  ),
});

/** Names open a small card. Your own name stands out. */
export const NamesAndRecords = meta.story({
  args: {
    size: "sm",
    me: "nancy",
    mentionDetails: details,
    value: doc(
      p(
        at("nancy"),
        " can you call them? ",
        at("diana"),
        " says ",
        inv("inv-2087"),
        " is still open.",
      ),
    ),
  },
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "@Diana Weatherby" }));
    await expect(await screen.findByText("Finance Manager")).toBeInTheDocument();
    await settled();
  },
});

/** Addresses that could run a script lose their link, and unknown pieces keep their words. */
export const NothingUnsafe = meta.story({
  args: {
    value: doc(
      p(
        "Do not press ",
        linked("this", "javascript:alert(1)"),
        " or ",
        linked("this", "//evil.example"),
        ".",
      ),
      { type: "somethingNew", content: [p("Words from a newer version still show.")] },
    ),
  },
  play: async ({ args }) => {
    await expect(screen.queryAllByRole("link")).toHaveLength(0);
    await expect(toPlainText(args.value)).toContain("Do not press this or this.");
  },
});
