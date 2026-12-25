import { Button, MenuItem, OverflowMenu, Select } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select
        aria-label="Department"
        placeholder="Choose a Department"
        className="w-56"
        items={[
          { value: "payroll", label: "Payroll" },
          { value: "fleet", label: "Fleet" },
          { value: "school", label: "Training School" },
        ]}
      />
      <Button variant="secondary">Apply</Button>
      <OverflowMenu label="More Filters">
        <MenuItem>Save This Filter</MenuItem>
        <MenuItem>Clear All</MenuItem>
      </OverflowMenu>
    </div>
  );
}
