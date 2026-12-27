import { CopyButton } from "@vera-ui/react";
import { expect, fn, screen, spyOn, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

/** What the browser refuses to copy. Every other text is copied, also on a page with all stories. */
const BLOCKED = "BLOCKED-01";

const meta = preview.meta({
  title: "Actions/Copy Button",
  component: CopyButton,
  args: { value: "EMP-04821", onCopy: fn() },
  beforeEach: () => {
    // Tests run without clipboard permission, so it counts as copied when the browser refuses.
    const write = navigator.clipboard.writeText.bind(navigator.clipboard);
    spyOn(navigator.clipboard, "writeText").mockImplementation(async (text) => {
      if (text === BLOCKED) throw new Error("Blocked");
      void write(text).catch(() => {});
    });
  },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Copy" }));
    await expect(navigator.clipboard.writeText).toHaveBeenCalledWith("EMP-04821");
    await expect(args.onCopy).toHaveBeenCalledWith("EMP-04821");
    await expect(canvas.getByRole("status")).toHaveTextContent("Copied");
  },
});

export const IconOnly = meta.story({
  name: "Next to an ID",
  args: { iconOnly: true, label: "Copy Employee ID", size: "sm" },
  render: (args) => (
    <div className="flex items-center gap-1 type-code-01">
      EMP-04821
      <CopyButton {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Copy Employee ID" });
    await userEvent.click(button);
    await expect(canvas.getByRole("status")).toHaveTextContent("Copied");
    await waitFor(() => expect(screen.getAllByText("Copied").length).toBeGreaterThan(1));
    // The confirmation goes away by itself, and the tooltip with it.
    await userEvent.unhover(button);
    await waitFor(() => expect(button).not.toHaveAttribute("data-popup-open"), { timeout: 4000 });
    await waitFor(() => expect(screen.queryByText("Copy Employee ID")).toBeNull());
  },
});

export const Failed = meta.story({
  name: "When copying fails",
  args: { value: BLOCKED },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Copy" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Copy Failed");
  },
});
