import { Skeleton, SkeletonGroup } from "@vera-ui/react";

export default function Example() {
  return (
    <SkeletonGroup label="Loading Hours" className="w-56">
      <Skeleton height={110} radius="container" />
    </SkeletonGroup>
  );
}
