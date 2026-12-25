import { Button, type StepItem, Steps, StepTransition } from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Navigation/Steps",
  component: Steps,
  parameters: { layout: "padded" },
});

const steps: StepItem[] = [
  { id: "person", label: "Personal Details", description: "Name, address and contacts" },
  { id: "job", label: "Job and Team", description: "Role, manager and start date" },
  { id: "pay", label: "Pay", description: "Salary, bank and tax" },
  { id: "docs", label: "Documents", optional: true },
];

const answers: Record<string, string> = {
  person: "Nicole Parker, Albany",
  job: "Accountant, Finance",
  pay: "Monthly, bank transfer",
  docs: "2 files added",
};

function Flow() {
  const [at, setAt] = useState(1);
  const done = at >= steps.length;
  return (
    <div className="max-w-3xl">
      <Steps
        aria-label="New Employee Steps"
        steps={steps.map((step, i) => (i < at ? { ...step, description: answers[step.id] } : step))}
        current={steps[Math.min(at, 3)]?.id ?? ""}
        complete={done}
        onStepSelect={(id) => setAt(steps.findIndex((step) => step.id === id))}
      />
      <StepTransition step={at} axis="x" className="mt-6 min-h-24">
        <h2 className="type-heading-02">{done ? "Everything Is In" : steps[at]?.label}</h2>
        <p className="mt-1 type-body-01 text-text-secondary">
          {done ? "You can still go back to any step." : steps[at]?.description}
        </p>
      </StepTransition>
      <div className="flex gap-2">
        <Button variant="secondary" disabled={at === 0} onClick={() => setAt(at - 1)}>
          Back
        </Button>
        <Button disabled={done} onClick={() => setAt(at + 1)}>
          {at === 3 ? "Finish" : "Continue"}
        </Button>
      </div>
    </div>
  );
}

const settled = () =>
  waitFor(() =>
    expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
  );

/** Each line fills as its step is finished, and what was chosen shows underneath. */
export const Default = meta.story({
  render: () => <Flow />,
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    await expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Pay");
    await settled();
  },
});

/** Every step done. */
export const Complete = meta.story({
  args: { steps, current: "docs", complete: true, "aria-label": "New Employee Steps" },
});

/** A step that needs fixing. */
export const NeedsFixing = meta.story({
  args: {
    "aria-label": "Year-End Steps",
    current: "pay",
    steps: steps.map((step) =>
      step.id === "job" ? { ...step, error: true, description: "Start date is missing" } : step,
    ),
  },
});

/** Down the side, for a long list of tasks. */
export const Vertical = meta.story({
  args: { steps, current: "pay", orientation: "vertical", "aria-label": "New Employee Steps" },
});
