import { CalendarPlus, Camera, FilePlus, Plus, UserPlus } from "@phosphor-icons/react";
import { FloatingActionButton } from "@vera-ui/react";
import type { ReactNode } from "react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";

/** A phone-sized frame, so the button floats inside it instead of over Storybook. */
function Phone({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-[560px] w-[320px] overflow-hidden rounded-[28px] border-8 border-gray-900 bg-background">
      <div className="space-y-2 p-4">
        <div className="type-heading-03">Leave Requests</div>
        {["Nicole Parker", "Arthur Reed", "Grace Oakley", "Tom Beckett", "Sarah Lindley"].map(
          (name) => (
            <div
              key={name}
              className="rounded-container border border-border-subtle-01 bg-layer-01 p-3 type-body-compact-01"
            >
              {name}
              <div className="type-helper-01 text-text-secondary">2 days, January 3 to 4</div>
            </div>
          ),
        )}
      </div>
      {children}
    </div>
  );
}

const onNew = fn();

const meta = preview.meta({
  title: "Actions/Floating Action Button",
  component: FloatingActionButton,
  args: {
    label: "New Request",
    icon: Plus,
    position: "absolute",
    showOn: "always",
    onClick: onNew,
  },
  argTypes: { icon: { control: false } },
  render: (args) => (
    <Phone>
      <FloatingActionButton {...args} />
    </Phone>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "New Request" }));
    await expect(onNew).toHaveBeenCalledOnce();
  },
});

export const Extended = meta.story({
  args: { extended: true },
});

export const Centered = meta.story({
  args: { extended: true, align: "center" },
});

const onPhoto = fn();

export const SpeedDial = meta.story({
  name: "Speed dial",
  args: {
    label: "Create",
    actions: [
      { label: "Leave Request", icon: CalendarPlus },
      { label: "New Employee", icon: UserPlus },
      { label: "Expense Claim", icon: FilePlus },
      { label: "Scan Receipt", icon: Camera, onClick: onPhoto },
    ],
  },
  play: async ({ canvas, userEvent }) => {
    const main = canvas.getByRole("button", { name: "Create" });
    await expect(main).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(main);
    await expect(main).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(await canvas.findByRole("button", { name: "Scan Receipt" }));
    await expect(onPhoto).toHaveBeenCalledOnce();
    await expect(main).toHaveAttribute("aria-expanded", "false");
  },
});
