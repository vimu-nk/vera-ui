import { Button, ErrorBoundary } from "@vera-ui/react";
import { useState } from "react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";

function Chart({ broken }: { broken: boolean }) {
  if (broken) throw new Error("Cannot read the attendance totals");
  return (
    <div className="flex h-32 items-end gap-2 px-4 pb-4">
      {[40, 65, 50, 80, 72].map((h, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed demo bars
        <span key={i} className="w-8 rounded-t-tag bg-interactive" style={{ height: `${h}%` }} />
      ))}
    </div>
  );
}

const meta = preview.meta({
  title: "Feedback/Error Boundary",
  component: ErrorBoundary,
  args: { onError: fn(), children: null },
  render: ({ children: _c, ...args }) => {
    const [broken, setBroken] = useState(false);
    return (
      <div className="flex w-[28rem] max-w-full flex-col gap-3">
        <Button
          size="sm"
          variant="secondary"
          className="self-start"
          onClick={() => setBroken(true)}
        >
          Break the Chart
        </Button>
        <div className="grid grid-cols-2 gap-3">
          <section className="rounded-container border border-border-subtle-01 bg-layer-01">
            <h3 className="px-4 pt-4 type-heading-compact-01">Attendance</h3>
            <ErrorBoundary {...args} resetKeys={[broken]}>
              <Chart broken={broken} />
            </ErrorBoundary>
          </section>
          <section className="rounded-container border border-border-subtle-01 bg-layer-01 p-4">
            <h3 className="type-heading-compact-01">Headcount</h3>
            <p className="mt-2 type-metric-02">214</p>
            <p className="type-helper-01 text-text-secondary">Still works</p>
          </section>
        </div>
      </div>
    );
  },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    // React reports caught errors on the console; that is expected here.
    const original = console.error;
    console.error = () => {};
    try {
      await userEvent.click(canvas.getByRole("button", { name: "Break the Chart" }));
      await expect(canvas.getByRole("alert")).toHaveTextContent("This Part Couldn't Load");
      await expect(args.onError).toHaveBeenCalled();
      await expect(canvas.getByText("Still works")).toBeVisible();
    } finally {
      console.error = original;
    }
  },
});

function Broken(): never {
  throw new Error("Cannot read the payroll summary");
}

/** In a wide panel the fallback switches to the centered look with the framed icon. */
export const InAPanel = meta.story({
  render: (args) => (
    <section className="w-[40rem] max-w-full rounded-container border border-border-subtle-01 bg-layer-01">
      <h3 className="px-4 pt-4 type-heading-compact-01">Payroll Summary</h3>
      <ErrorBoundary {...args} size="md">
        <Broken />
      </ErrorBoundary>
    </section>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("This Part Couldn't Load");
    await expect(canvas.getByRole("button", { name: "Copy Error Details" })).toBeVisible();
  },
});

/** Both looks side by side: compact for cards and table cells, full for panels and pages. */
export const Layouts = meta.story({
  render: (args) => (
    <div className="grid w-[48rem] max-w-full grid-cols-2 gap-3">
      {(["compact", "full"] as const).map((layout) => (
        <section
          key={layout}
          className="rounded-container border border-border-subtle-01 bg-layer-01"
        >
          <h3 className="px-4 pt-4 type-heading-compact-01">
            {layout === "compact" ? "Compact" : "Full"}
          </h3>
          <ErrorBoundary {...args} layout={layout}>
            <Broken />
          </ErrorBoundary>
        </section>
      ))}
    </div>
  ),
});
