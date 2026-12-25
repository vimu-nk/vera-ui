import {
  Button,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Slider,
} from "@vera-ui/react";

export default function Example() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>Mileage</PopoverTrigger>
      <PopoverContent
        title="Mileage"
        description="Only vehicles that have driven this much."
        footer={
          <>
            <PopoverClose render={<Button size="sm" variant="ghost" />}>Reset</PopoverClose>
            <PopoverClose render={<Button size="sm" />}>Apply</PopoverClose>
          </>
        }
      >
        <Slider hideLabel label="Mileage" defaultValue={[40, 160]} max={300} />
      </PopoverContent>
    </Popover>
  );
}
