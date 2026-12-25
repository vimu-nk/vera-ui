import { SkipLink } from "@vera-ui/react";
import { expect, screen, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Navigation/Skip Link",
  component: SkipLink,
  parameters: { layout: "fullscreen" },
});

/** Press Tab: it slides in at the top left. Enter jumps past the navigation. */
export const Default = meta.story({
  render: () => (
    <div className="min-h-48 bg-background">
      <SkipLink href="#content" />
      <nav aria-label="Main" className="flex gap-4 p-6 pt-14 type-body-01">
        {["Home", "People", "Payroll"].map((label) => (
          <a key={label} href="#top" className="text-link-text">
            {label}
          </a>
        ))}
      </nav>
      <main id="content" className="p-6 type-body-01 text-text-secondary outline-none">
        The content starts here.
      </main>
    </div>
  ),
  play: async () => {
    await userEvent.tab();
    const link = screen.getByRole("link", { name: "Skip to Content" });
    await expect(link).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(screen.getByRole("main")).toHaveFocus();
    link.focus();
  },
});
