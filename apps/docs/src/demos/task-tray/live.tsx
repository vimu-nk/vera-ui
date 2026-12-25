import { Button, TaskTray } from "@vera-ui/react";
import { useEffect, useState } from "react";

export default function Example() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState(0);
  const running = open && rows < 2400;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setRows((now) => Math.min(2400, now + 200)), 500);
    return () => clearInterval(timer);
  }, [running]);
  return (
    <>
      <Button
        onClick={() => {
          setRows(0);
          setOpen(true);
        }}
      >
        Import Employees
      </Button>
      {open && (
        <TaskTray
          tasks={[
            {
              id: "import",
              title: "Import 2,400 Employees",
              status: running ? "running" : "done",
              progress: rows / 24,
              detail: running ? `${rows.toLocaleString("en-US")} of 2,400 rows` : "All rows are in",
            },
            {
              id: "letters",
              title: "Print 212 Letters",
              status: "failed",
              detail: "The printer is out of paper",
            },
          ]}
          onRetry={() => undefined}
          onOpen={() => setOpen(false)}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
