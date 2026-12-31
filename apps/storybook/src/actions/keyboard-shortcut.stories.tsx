import { Kbd } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Actions/Keyboard Shortcut",
  component: Kbd,
  args: { keys: ["mod", "k"] },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    // Screen readers hear key names, not symbols.
    await expect(canvas.getByText("Command or Control plus K")).toBeInTheDocument();
  },
});

export const Examples = meta.story({
  render: () => (
    <dl className="grid grid-cols-[auto_auto] items-center gap-x-8 gap-y-3 type-body-compact-01">
      <dt>Search</dt>
      <dd>
        <Kbd keys={["mod", "k"]} />
      </dd>
      <dt>Save Changes</dt>
      <dd>
        <Kbd keys={["mod", "s"]} />
      </dd>
      <dt>Redo</dt>
      <dd>
        <Kbd keys={["mod", "shift", "z"]} />
      </dd>
      <dt>Go to Payroll</dt>
      <dd>
        <Kbd keys={["g", "p"]} />
      </dd>
      <dt>Submit Form</dt>
      <dd>
        <Kbd keys={["mod", "enter"]} />
      </dd>
      <dt>Close Panel</dt>
      <dd>
        <Kbd keys={["escape"]} />
      </dd>
    </dl>
  ),
});

export const InText = meta.story({
  name: "In running text",
  render: () => (
    <p className="max-w-reading type-body-01">
      Press <Kbd keys={["mod", "k"]} /> anywhere to search employees, invoices and vehicles.
    </p>
  ),
});

export const Signs = meta.story({
  name: "Signs and words",
  render: () => (
    <p className="flex gap-4">
      <Kbd keys={["shift", "enter"]} />
      <Kbd keys={["tab", "backspace", "down"]} />
      <Kbd keys={["escape"]} />
    </p>
  ),
  play: async ({ canvas, canvasElement }) => {
    // Signs where keyboards print one, words elsewhere, and names for screen readers.
    await expect(canvasElement.querySelectorAll("kbd svg")).toHaveLength(5);
    await expect(canvas.getByText("Esc")).toBeVisible();
    await expect(canvas.getByText("Shift plus Enter")).toBeInTheDocument();
  },
});
