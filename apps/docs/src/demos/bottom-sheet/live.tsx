import {
  BottomSheet,
  BottomSheetContent,
  Button,
  DrawerClose,
  DrawerTrigger,
  RadioGroup,
} from "@vera-ui/react";

export default function Example() {
  return (
    <BottomSheet>
      <DrawerTrigger render={<Button />}>Choose a Bay</DrawerTrigger>
      <BottomSheetContent
        title="Choose a Bay"
        footer={<DrawerClose render={<Button />}>Take Bay 2</DrawerClose>}
      >
        <RadioGroup
          label="Free Bays"
          defaultValue="2"
          options={[
            { value: "2", label: "Bay 2", description: "Free until 2:00 PM" },
            { value: "4", label: "Bay 4", description: "Free all day" },
          ]}
        />
      </BottomSheetContent>
    </BottomSheet>
  );
}
