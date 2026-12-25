import { Person } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { faces } from "./data";

const meta = preview.meta({
  title: "Data Display/Person",
  component: Person,
  args: {
    name: "Nicole Parker",
    description: "Payroll Manager",
    image: faces.nicole,
    presence: "online",
  },
});

export const Default = meta.story({});

export const Sizes = meta.story({
  render: () => (
    <div className="flex flex-col gap-6">
      <Person name="Roger Bennett" image={faces.roger} size="sm" />
      <Person name="Roger Bennett" image={faces.roger} description="Driver, New York" />
      <Person name="Roger Bennett" image={faces.roger} description="Driver, New York" size="lg" />
    </div>
  ),
});

/** Point at the name for a short summary, press it for the whole page. */
export const WithPreview = meta.story({
  args: {
    href: "#nicole",
    preview: (
      <div className="flex flex-col gap-1 type-body-compact-01">
        <span className="font-semibold">Nicole Parker</span>
        <span className="text-text-secondary">Payroll Manager, Finance</span>
        <span className="text-text-secondary">New York Head Office, 3rd Floor</span>
      </div>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Nicole Parker" })).toHaveAttribute(
      "href",
      "#nicole",
    );
  },
});

export const Company = meta.story({
  args: {
    name: "Lansdowne Traders",
    description: "Supplier since 2019",
    kind: "thing",
    image: undefined,
    presence: undefined,
  },
});

export const NoOne = meta.story({
  args: { name: null, description: undefined, image: undefined, presence: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Unassigned")).toBeVisible();
  },
});
