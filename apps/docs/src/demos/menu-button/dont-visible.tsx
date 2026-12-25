import { MenuItem, OverflowMenu } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex items-center gap-1">
      <span className="me-4 type-body-01">Grade 11 Science</span>
      <OverflowMenu label="Actions for Grade 11 Science">
        <MenuItem>Edit Marks</MenuItem>
      </OverflowMenu>
    </div>
  );
}
