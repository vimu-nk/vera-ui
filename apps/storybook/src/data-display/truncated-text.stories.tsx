import { TruncatedText } from "@vera-ui/react";
import { expect, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";

const long =
  "Replace the front brake pads and check the hand brake cable before the van goes back on the airport route.";

const meta = preview.meta({
  title: "Data Display/Truncated Text",
  component: TruncatedText,
  args: { children: long },
  decorators: [
    (Story) => (
      <div className="w-72 type-body-compact-01">
        <Story />
      </div>
    ),
  ],
});

/** Hover or focus shows the rest; a click or tap unfolds it in place. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    const text = canvas.getByRole("button");
    await expect(text).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(text);
    await expect(text).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Enter}");
    await expect(text).toHaveAttribute("aria-expanded", "false");
  },
});

export const TwoLines = meta.story({ args: { lines: 2 } });

/** File names and IDs keep their ending. */
export const CutInTheMiddle = meta.story({
  args: { children: "Employment-Contract-Nicole-Parker-Final-Signed-2026.pdf", cut: "middle" },
});

/** Text that fits is plain text, with nothing to focus. */
export const Fits = meta.story({
  args: { children: "Replace brake pads" },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull();
  },
});
