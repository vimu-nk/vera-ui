import { Button, ConfirmPopover } from "@vera-ui/react";

export default function Example() {
  return (
    <ConfirmPopover
      tone="default"
      title="Hand Over to Grace?"
      description="She gets an email, and the order leaves your list."
      confirmLabel="Hand Over"
      onConfirm={() => new Promise((done) => setTimeout(done, 1000))}
    >
      <Button variant="secondary">Hand Over Order</Button>
    </ConfirmPopover>
  );
}
