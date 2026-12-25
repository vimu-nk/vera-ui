import { FloatingActionButton } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="relative h-32 w-full">
      <FloatingActionButton label="New Claim" position="absolute" showOn="always" />
    </div>
  );
}
