import { TargetBar } from "@vera-ui/react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { USD } from "./data";

const money = { ...USD, compact: true };
const meta = preview.meta({
  title: "Charts and Metrics/Target Bar",
  component: TargetBar,
  args: {
    label: "Sales This Quarter",
    value: 38_400_000,
    target: 50_000_000,
    format: money,
    className: "w-96",
  },
});

export const Default = meta.story({});

export const GoalsAndLimits = meta.story({
  name: "Goals and Limits",
  render: () => (
    <div className="flex w-full max-w-md flex-col gap-8">
      <TargetBar
        label="Fees Collected"
        value={38_400_000}
        target={50_000_000}
        expected={41_000_000}
        format={money}
      />
      <TargetBar label="Students Enrolled" value={1312} target={1250} />
      <TargetBar
        label="Travel Budget"
        value={2_950_000}
        target={4_000_000}
        goal="limit"
        format={money}
      />
      <TargetBar
        label="Overtime Budget"
        value={34_800_000}
        target={32_000_000}
        goal="limit"
        format={money}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(/Expected by Today \$41m/i)).toBeVisible();
    const mark = canvasElement.querySelector("[data-hint]") as HTMLElement;
    await userEvent.hover(mark);
    await waitFor(() =>
      expect(document.querySelector("[data-hint-box]")).toHaveTextContent(
        /Expected by Today: \$41m/i,
      ),
    );
    await userEvent.unhover(mark);
    await waitFor(() => expect(document.querySelector("[data-hint-box]")).toBeNull());
  },
});
