import { Button, Drawer, DrawerContent, DrawerTrigger } from "@vera-ui/react";

export default function Example() {
  return (
    <Drawer modal={false}>
      <DrawerTrigger render={<Button variant="secondary" />}>Open Beside the Page</DrawerTrigger>
      <DrawerContent size="sm" resizable title="Shift Rules">
        <p className="type-body-01">
          Eleven hours of rest between two shifts. You can still scroll and use the page behind
          this.
        </p>
      </DrawerContent>
    </Drawer>
  );
}
