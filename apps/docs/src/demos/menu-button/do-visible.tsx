import { PencilSimple } from "@phosphor-icons/react";
import { IconButton, MenuItem, OverflowMenu } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex items-center gap-1">
      <span className="me-4 type-body-01">Grade 11 Science</span>
      <IconButton icon={PencilSimple} label="Edit Marks" />
      <OverflowMenu label="Actions for Grade 11 Science">
        <MenuItem>Print Mark Sheet</MenuItem>
        <MenuItem>Move to Another Term</MenuItem>
      </OverflowMenu>
    </div>
  );
}
