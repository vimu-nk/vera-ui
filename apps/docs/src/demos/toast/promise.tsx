import { Button, useToast } from "@vera-ui/react";

export default function Example() {
  const toast = useToast();
  const send = () => new Promise<number>((done) => setTimeout(() => done(12), 1600));
  return (
    <Button
      variant="secondary"
      onClick={() =>
        toast.promise(send(), {
          loading: "Sending Reminders",
          success: (count) => `${count} Reminders Sent`,
          error: "Reminders Not Sent",
        })
      }
    >
      Send Reminders
    </Button>
  );
}
