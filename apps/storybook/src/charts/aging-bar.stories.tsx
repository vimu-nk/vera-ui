import { AgingBar, ageSteps, Container } from "@vera-ui/react";
import { useState } from "react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { USD } from "./data";
import { invoices } from "./data-round-two";

const steps = ageSteps(invoices, {
  date: (invoice) => invoice.due,
  value: (invoice) => invoice.amount,
  today: "2026-12-22",
});

const meta = preview.meta({
  title: "Charts and Metrics/Aging Bar",
  component: AgingBar,
  parameters: { layout: "padded" },
  args: { label: "Unpaid Invoices by Age", steps },
});

export const Default = meta.story({
  render: () => (
    <Container className="max-w-3xl">
      <AgingBar
        label="Unpaid Invoices by Age"
        steps={steps}
        format={USD}
        unit={["invoice", "invoices"]}
      />
    </Container>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Over 90 Days")).toBeVisible();
    await expect(steps.reduce((sum, step) => sum + step.count, 0)).toBe(invoices.length);
  },
});

export const Pressable = meta.story({
  name: "Press a Step to See What Is in It",
  render: function Render() {
    const [at, setAt] = useState(4);
    const step = steps[at];
    return (
      <Container className="max-w-3xl">
        <div className="flex flex-col gap-4">
          <AgingBar
            label="Unpaid Invoices by Age"
            steps={steps}
            format={USD}
            unit={["invoice", "invoices"]}
            selected={at}
            onSelect={(_, index) => setAt(index)}
          />
          <p className="type-body-compact-01 text-text-secondary">
            {step?.items
              .slice(0, 6)
              .map((invoice) => invoice.number)
              .join(", ")}
            {(step?.count ?? 0) > 6 && ` and ${(step?.count ?? 0) - 6} more`}
          </p>
        </div>
      </Container>
    );
  },
});
