import {
  Button,
  Container,
  DatePicker,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerTrigger,
  Field,
  KeyValueList,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  useToast,
} from "@vera-ui/react";

export default function Example() {
  const toast = useToast();
  return (
    <Container
      title="Order 4471"
      description="Beckett Motors, winter tires"
      actions={
        <>
          <Drawer>
            <DrawerTrigger render={<Button size="sm" variant="ghost" />}>
              See Customer
            </DrawerTrigger>
            <DrawerContent size="sm" title="Beckett Motors">
              Customer since 2019, 214 orders. The order is still there on the left.
            </DrawerContent>
          </Drawer>
          <Popover>
            <PopoverTrigger render={<Button size="sm" variant="ghost" />}>Hand Over</PopoverTrigger>
            <PopoverContent title="Hand Over To" width="sm">
              <Select
                aria-label="Colleague"
                defaultValue="grace"
                items={[
                  { value: "grace", label: "Grace Oakley" },
                  { value: "tom", label: "Tom Beckett" },
                ]}
              />
            </PopoverContent>
          </Popover>
          <Dialog>
            <DialogTrigger render={<Button size="sm" variant="secondary" />}>
              Change Date
            </DialogTrigger>
            <DialogContent
              size="sm"
              title="Change Delivery Date"
              footer={
                <DialogClose render={<Button />} onClick={() => toast.success("Date Changed")}>
                  Change Date
                </DialogClose>
              }
            >
              <Field label="New Date">
                <DatePicker defaultValue={new Date(2027, 0, 11)} />
              </Field>
            </DialogContent>
          </Dialog>
        </>
      }
    >
      <KeyValueList
        columns={3}
        items={[
          { label: "Customer", value: "Beckett Motors" },
          { label: "Delivery", value: "January 4, 2027" },
          { label: "Hold", value: "No", info: "Nothing leaves until somebody releases it." },
        ]}
      />
    </Container>
  );
}
