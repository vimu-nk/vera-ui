import { Button, Popover, PopoverContent, PopoverTrigger } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <Popover key={side}>
          <PopoverTrigger render={<Button variant="secondary" />}>{side}</PopoverTrigger>
          <PopoverContent side={side} width="sm" title="Bay 2">
            Free until 2:00 PM.
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}
