import { Button, useToast } from "@vera-ui/react";

export default function Example() {
  const toast = useToast();
  return (
    <Button
      onClick={() =>
        toast.success("Leave Request Sent", {
          description: "Your manager will reply within 2 days.",
        })
      }
    >
      Send Request
    </Button>
  );
}
