import { Button, useToast } from "@vera-ui/react";

export default function Example() {
  const toast = useToast();
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" onClick={() => toast.success("Pay Stub Sent")}>
        Success
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast.info("Nicole Joined the Call", { description: "Started at 10:02 AM." })
        }
      >
        Info
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast.warning("Low Stock", { description: "Only 4 brake pads are left in Bay 2." })
        }
      >
        Warning
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast.error("Pay Stub Not Sent", {
            description: "The mail server didn't answer. Try again in a few minutes.",
          })
        }
      >
        Error
      </Button>
    </div>
  );
}
