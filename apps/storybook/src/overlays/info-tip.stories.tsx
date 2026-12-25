import { InfoTip } from "@vera-ui/react";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Overlays/Info Tip",
  component: InfoTip,
  args: {
    label: "About Overtime Rate",
    children:
      "Hours over 45 in a week are paid at 1.5 times the normal rate, as set by your payroll policy.",
  },
  render: (args) => (
    <div className="flex items-center gap-1.5 type-label-02 text-text-primary">
      Overtime Rate
      <InfoTip {...args} />
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "About Overtime Rate" }));
    await waitFor(() => expect(screen.getByText(/paid at 1.5 times/)).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByText(/paid at 1.5 times/)).toBeNull());
  },
});

export const WithLink = meta.story({
  name: "With a title and link",
  args: { title: "Overtime Rate", href: "#overtime-policy" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "About Overtime Rate" }));
    await waitFor(() =>
      expect(screen.getByRole("link", { name: "Learn More" })).toHaveAttribute(
        "href",
        "#overtime-policy",
      ),
    );
  },
});
