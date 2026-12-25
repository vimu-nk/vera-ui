import { Skeleton, SkeletonGroup, SkeletonText } from "@vera-ui/react";

export default function Example() {
  return (
    <SkeletonGroup label="Loading Hours" className="w-56">
      <SkeletonText lines={1} variant="label" />
      <Skeleton className="mt-2" width={96} height={28} index={1} />
    </SkeletonGroup>
  );
}
