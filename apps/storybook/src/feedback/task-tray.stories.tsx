import { type BackgroundTask, Button, TaskTray, ToastProvider, useToast } from "@vera-ui/react";
import { useEffect, useState } from "react";
import { expect, fn, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const start: BackgroundTask[] = [
  { id: "import", title: "Import 2,400 Employees", status: "running", progress: 35 },
  {
    id: "payroll",
    title: "Payroll Run · November",
    status: "running",
    progress: null,
    detail: "Calculating tax",
  },
  {
    id: "export",
    title: "Export Fleet Report",
    status: "done",
    detail: "fleet-dec.xlsx · 220 KB",
    openLabel: "Download",
  },
  {
    id: "results",
    title: "Publish Exam Results",
    status: "failed",
    detail: "12 students have no grade",
  },
];

function Demo({ speed = 400 }: { speed?: number }) {
  const [tasks, setTasks] = useState(start);
  const toast = useToast();
  useEffect(() => {
    const timer = setInterval(() => {
      setTasks((list) =>
        list.map((t) => {
          if (t.id !== "import" || t.status !== "running") return t;
          const progress = Math.min(100, (t.progress ?? 0) + 15);
          return progress >= 100
            ? { ...t, status: "done", progress, detail: "2,400 added", openLabel: "View" }
            : {
                ...t,
                progress,
                detail: `${Math.round(progress * 24).toLocaleString("en-US")} of 2,400 rows`,
              };
        }),
      );
    }, speed);
    return () => clearInterval(timer);
  }, [speed]);
  return (
    <div className="min-h-[34rem] p-6">
      <p className="max-w-md type-body-compact-01 text-text-secondary">
        Keep working while jobs run. Toasts rise above the tray instead of covering it.
      </p>
      <Button className="mt-4" variant="secondary" onClick={() => toast.success("Shift Saved")}>
        Show a Toast
      </Button>
      <TaskTray
        tasks={tasks}
        onCancel={(id) =>
          setTasks((l) =>
            l.map((t) => (t.id === id ? { ...t, status: "canceled", detail: "Canceled" } : t)),
          )
        }
        onRetry={(id) =>
          setTasks((l) =>
            l.map((t) =>
              t.id === id ? { ...t, status: "running", progress: 10, detail: undefined } : t,
            ),
          )
        }
        onOpen={fn()}
        onClearFinished={() =>
          setTasks((l) => l.filter((t) => t.status === "running" || t.status === "queued"))
        }
        onClose={() => setTasks([])}
      />
    </div>
  );
}

const meta = preview.meta({
  title: "Feedback/Task Tray",
  component: TaskTray,
  parameters: { layout: "fullscreen" },
  args: { tasks: start },
  decorators: [(Story) => <ToastProvider>{Story()}</ToastProvider>],
});

export const Default = meta.story({
  name: "Jobs Running",
  render: () => <Demo />,
  play: async ({ canvas, userEvent }) => {
    await waitFor(() =>
      expect(canvas.getByRole("heading", { name: "Background Tasks" })).toBeVisible(),
    );
    await waitFor(() => expect(canvas.getByText("2,400 added")).toBeVisible(), { timeout: 5000 });
    await userEvent.click(canvas.getByRole("button", { name: "Hide Tasks" }));
    await expect(canvas.getAllByText("Export Fleet Report")[0]).not.toBeVisible();
  },
});

export const Collapsed = meta.story({
  args: { defaultCollapsed: true, onCancel: fn() },
  render: (args) => (
    <div className="min-h-[12rem]">
      <TaskTray {...args} />
    </div>
  ),
});
