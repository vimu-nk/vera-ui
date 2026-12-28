import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  useDialog,
} from "@vera-ui/react";
import { useState } from "react";

function Pay({ onBusyChange }: { onBusyChange: (busy: boolean) => void }) {
  const { close } = useDialog();
  const [paying, setPaying] = useState(false);
  const pay = async () => {
    setPaying(true);
    onBusyChange(true);
    await new Promise((resolve) => setTimeout(resolve, 3000));
    setPaying(false);
    onBusyChange(false);
    close();
  };
  return (
    <Button loading={paying} onClick={pay}>
      Pay Invoice
    </Button>
  );
}

export default function Example() {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog locked={busy}>
      <DialogTrigger render={<Button variant="secondary" />}>Pay INV-2087</DialogTrigger>
      <DialogContent
        size="sm"
        title="Pay INV-2087"
        footer={
          <>
            <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
            <Pay onBusyChange={setBusy} />
          </>
        }
      >
        {busy ? "The bank is working on it." : "The money leaves the account today."}
      </DialogContent>
    </Dialog>
  );
}
