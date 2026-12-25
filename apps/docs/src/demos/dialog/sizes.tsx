import { Button, Dialog, DialogClose, DialogContent, DialogTrigger } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      {(["sm", "md", "lg", "full"] as const).map((size) => (
        <Dialog key={size}>
          <DialogTrigger render={<Button variant="secondary" />}>{size}</DialogTrigger>
          <DialogContent
            size={size}
            title="Opening Hours"
            footer={<DialogClose render={<Button />}>Done</DialogClose>}
          >
            <p className="type-body-01">
              The workshop is open from 7:00 AM to 6:00 PM, and to 1:00 PM on Saturday.
            </p>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  );
}
