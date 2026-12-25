import { Skeleton, SkeletonGroup } from "@vera-ui/react";

export default function Example() {
  return (
    <SkeletonGroup label="Loading Figures" className="grid w-96 max-w-full grid-cols-3 gap-3">
      {[0, 1, 2, 3, 4, 5].map((each) => (
        <Skeleton key={each} index={each} height={56} radius="container" />
      ))}
    </SkeletonGroup>
  );
}
