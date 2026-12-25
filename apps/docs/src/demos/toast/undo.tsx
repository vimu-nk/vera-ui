import { Button, useToast } from "@vera-ui/react";

export default function Example() {
  const toast = useToast();
  return (
    <Button
      variant="secondary"
      onClick={() =>
        toast.show({
          title: "3 Rows Deleted",
          description: "They stay in the trash for 30 days.",
          action: { label: "Undo", onClick: () => toast.success("Rows Restored") },
        })
      }
    >
      Delete 3 Rows
    </Button>
  );
}
