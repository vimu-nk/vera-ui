export const taskTrayWords = {
  title: "Background Tasks",
  /** Under the title while something runs: "2 Running · 40%". */
  running: (count: number, percent?: string) =>
    `${count} Running${percent === undefined ? "" : ` · ${percent}`}`,
  finished: (count: number) => `${count} ${count === 1 ? "Task" : "Tasks"} Finished`,
  show: "Show Tasks",
  hide: "Hide Tasks",
  close: "Close Tasks",
  clearFinished: "Clear Finished",

  // One task.
  statusQueued: "Waiting",
  statusRunning: "Running",
  statusDone: "Done",
  statusFailed: "Failed",
  statusCanceled: "Canceled",
  /** Read out when it ends: "Import 2,400 Employees: Done". */
  ended: (task: string, status: string) => `${task}: ${status}`,
  cancel: "Cancel",
  open: "Open",
  retry: (task: string) => `Retry ${task}`,
};
