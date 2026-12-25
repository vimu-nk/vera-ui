import { Funnel } from "@phosphor-icons/react";
import { Button, Checkbox, Icon, Popover, PopoverContent, PopoverTrigger } from "@vera-ui/react";

export default function Example() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" startIcon={<Icon icon={Funnel} />} />}>
        Filter
      </PopoverTrigger>
      <PopoverContent title="Show">
        <div className="grid gap-3">
          <Checkbox label="On the Road" defaultChecked />
          <Checkbox label="In the Workshop" defaultChecked />
          <Checkbox label="Sold" />
        </div>
      </PopoverContent>
    </Popover>
  );
}
