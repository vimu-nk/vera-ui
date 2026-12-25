import { Lozenge, PreviewCard } from "@vera-ui/react";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const person = (
  <div className="flex gap-3">
    <div
      aria-hidden
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-teal-subtle type-label-02 text-accent-teal-text"
    >
      NP
    </div>
    <div className="flex min-w-0 flex-col gap-1">
      <p className="type-heading-compact-01 text-text-primary">Nadine Parker</p>
      <p className="type-body-compact-01 text-text-secondary">Payroll Lead · Finance</p>
      <p className="type-helper-01 text-text-helper">New York office · Reports to Ralph Shaw</p>
      <Lozenge tone="success" className="self-start">
        Available
      </Lozenge>
    </div>
  </div>
);

const meta = preview.meta({
  title: "Overlays/Preview Card",
  component: PreviewCard,
});

export const Person = meta.story({
  render: () => (
    <p className="max-w-96 type-body-01 text-text-primary">
      Pay stubs were approved by{" "}
      <PreviewCard content={person}>
        <a href="#people/nadine" className="text-link-text underline">
          Nadine Parker
        </a>
      </PreviewCard>{" "}
      this morning.
    </p>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("link", { name: "Nadine Parker" }));
    await waitFor(() => expect(screen.getByText("Payroll Lead · Finance")).toBeVisible(), {
      timeout: 2000,
    });
  },
});
