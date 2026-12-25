import { Button, useToast } from "@vera-ui/react";

export default function Example() {
  const toast = useToast();
  const start = () => {
    let percent = 0;
    const task = toast.task({ title: "Exporting Payroll", progress: 0 });
    const timer = setInterval(() => {
      percent += 20;
      task.update({ progress: percent });
      if (percent < 100) return;
      clearInterval(timer);
      task.done({
        title: "Export Ready",
        description: "payroll-december.xlsx, 84 kB",
        action: { label: "Download", onClick: () => undefined },
      });
    }, 500);
  };
  return (
    <Button variant="secondary" onClick={start}>
      Export Payroll
    </Button>
  );
}
