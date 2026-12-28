import { ArrowRight, DownloadSimple, Plus, Trash } from "@phosphor-icons/react";
import { Button, Icon } from "@vera-ui/react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Actions/Button",
  component: Button,
  args: { children: "Save Changes", onClick: fn() },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["primary", "secondary", "subtle", "ghost", "danger", "danger-quiet"],
    },
    size: { control: "inline-radio", options: ["sm", "md", "lg", "xl"] },
  },
});

export const Primary = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save Changes" }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

export const Variants = meta.story({
  render: (args) => (
    <div className="flex flex-wrap gap-3">
      <Button {...args} variant="primary">
        Primary
      </Button>
      <Button {...args} variant="secondary">
        Secondary
      </Button>
      <Button {...args} variant="subtle">
        Subtle
      </Button>
      <Button {...args} variant="ghost">
        Ghost
      </Button>
      <Button {...args} variant="danger">
        Delete
      </Button>
      <Button {...args} variant="danger-quiet">
        Remove
      </Button>
    </div>
  ),
});

export const Sizes = meta.story({
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args} size="sm">
        Small
      </Button>
      <Button {...args} size="md">
        Medium
      </Button>
      <Button {...args} size="lg">
        Large
      </Button>
      <Button {...args} size="xl">
        Extra Large
      </Button>
    </div>
  ),
});

export const WithIcons = meta.story({
  name: "With icons",
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args} startIcon={<Icon icon={Plus} weight="bold" />}>
        New Invoice
      </Button>
      <Button {...args} variant="secondary" startIcon={<Icon icon={DownloadSimple} />}>
        Export CSV
      </Button>
      <Button {...args} variant="ghost" endIcon={<Icon icon={ArrowRight} />}>
        Next Step
      </Button>
      <Button {...args} variant="danger" iconOnly aria-label="Delete Row">
        <Icon icon={Trash} />
      </Button>
    </div>
  ),
});

export const Loading = meta.story({
  args: { loading: true, children: "Saving" },
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole("button", { name: "Saving" });
    await expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeDisabled();
  },
});

export const Keyboard = meta.story({
  name: "Keyboard",
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    const button = canvas.getByRole("button");
    await expect(button).toHaveFocus();
    // The outline has to be seen, not only to have a width.
    await expect(getComputedStyle(button)).toMatchObject({
      outlineStyle: "solid",
      outlineWidth: "2px",
    });
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
});

export const AsLink = meta.story({
  name: "As a link",
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button href="#payroll" variant="secondary" endIcon={<Icon icon={ArrowRight} />}>
        Open Payroll
      </Button>
      <Button href="#help" target="_blank" variant="ghost">
        Help Center
      </Button>
      <Button href="#reports" disabled variant="secondary">
        Reports
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: /Open Payroll/ });
    await expect(link).toHaveAttribute("href", "#payroll");
    await expect(canvas.getByRole("link", { name: "Help Center" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
    // A disabled link loses its address, so it cannot be followed.
    await expect(canvas.getByText("Reports")).not.toHaveAttribute("href");
  },
});

export const WithCount = meta.story({
  name: "With a count",
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button count={12}>Review Requests</Button>
      <Button variant="secondary" count={3}>
        Overdue Invoices
      </Button>
      <Button variant="ghost" count={240}>
        Unread
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Review Requests 12" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Unread 99+" })).toBeVisible();
  },
});
