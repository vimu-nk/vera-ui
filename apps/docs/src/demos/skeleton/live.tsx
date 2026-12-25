import { SkeletonCircle, SkeletonGroup, SkeletonText } from "@vera-ui/react";

export default function Example() {
  return (
    <SkeletonGroup label="Loading Employees" className="grid w-72 gap-4">
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex items-center gap-3">
          <SkeletonCircle size={32} index={row} />
          <SkeletonText lines={2} index={row} className="flex-1" />
        </div>
      ))}
    </SkeletonGroup>
  );
}
