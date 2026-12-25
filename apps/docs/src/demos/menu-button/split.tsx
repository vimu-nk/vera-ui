import { MenuItem, SplitButton } from "@vera-ui/react";

export default function Example() {
  return (
    <SplitButton
      menu={
        <>
          <MenuItem>Save as Draft</MenuItem>
          <MenuItem>Save and Close</MenuItem>
          <MenuItem shortcut={["mod", "shift", "s"]}>Save as Template</MenuItem>
        </>
      }
    >
      Save Timesheet
    </SplitButton>
  );
}
