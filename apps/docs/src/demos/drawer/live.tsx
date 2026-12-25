import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
  KeyValueList,
  Lozenge,
} from "@vera-ui/react";

export default function Example() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button />}>Open Order 4471</DrawerTrigger>
      <DrawerContent
        title="Order 4471"
        description={<Lozenge tone="warning">Waiting for Parts</Lozenge>}
        footer={<DrawerClose render={<Button variant="secondary" />}>Close</DrawerClose>}
      >
        <KeyValueList
          items={[
            { label: "Vehicle", value: "UTT-6173" },
            { label: "Driver", value: "Martin Gardner" },
            { label: "Due Back", value: "December 29, 2026" },
          ]}
        />
      </DrawerContent>
    </Drawer>
  );
}
