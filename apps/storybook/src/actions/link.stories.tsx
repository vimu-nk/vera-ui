import { Link } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Actions/Link",
  component: Link,
  args: { href: "#policy", children: "Leave Policy" },
  argTypes: {
    variant: { control: "inline-radio", options: ["inline", "standalone", "subtle"] },
  },
});

export const Inline = meta.story({
  render: (args) => (
    <p className="max-w-reading type-body-01">
      Staff can carry over five days. Read the <Link {...args} /> before you approve requests that
      go past the limit.
    </p>
  ),
});

export const Variants = meta.story({
  render: () => (
    <div className="flex flex-col items-start gap-3 type-body-compact-01">
      <Link href="#a" variant="inline">
        Inline Link
      </Link>
      <Link href="#b" variant="standalone">
        View All Students
      </Link>
      <Link href="#c" variant="subtle">
        INV-2041
      </Link>
    </div>
  ),
});

export const External = meta.story({
  args: { href: "https://www.openstreetmap.org", external: true, children: "OpenStreetMap" },
  render: (args) => (
    <p className="type-body-01">
      Map data from <Link {...args} />.
    </p>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "OpenStreetMap (opens in a new tab)" });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  },
});
