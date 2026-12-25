import { CopyButton } from "@vera-ui/react";
import { expect, fn, spyOn } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Actions/Copy Button",
  component: CopyButton,
  args: { value: "EMP-04821", onCopy: fn() },
  beforeEach: () => {
    // Tests run without clipboard permission, so stand in for the clipboard.
    spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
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
    await userEvent.click(canvas.getByRole("button", { name: "Copy Employee ID" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Copied");
  },
});

export const Failed = meta.story({
  name: "When copying fails",
  beforeEach: () => {
    spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("Blocked"));
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Copy" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Copy Failed");
  },
});
