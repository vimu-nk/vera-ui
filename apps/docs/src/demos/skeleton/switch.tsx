import { Avatar, Button, SkeletonCircle, SkeletonGroup, SkeletonText } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex w-72 flex-col items-start gap-4">
      <div className="h-10 w-full">
        {loading ? (
          <SkeletonGroup label="Loading Nicole Parker" className="flex items-center gap-3">
            <SkeletonCircle size={32} />
            <SkeletonText lines={2} className="flex-1" />
          </SkeletonGroup>
        ) : (
          <div className="flex items-center gap-3">
            <Avatar name="Nicole Parker" />
            <div>
              <p className="type-heading-compact-01">Nicole Parker</p>
              <p className="type-helper-01 text-text-secondary">Warehouse, Night Shift</p>
            </div>
          </div>
        )}
      </div>
      <Button size="sm" variant="secondary" onClick={() => setLoading(!loading)}>
        {loading ? "The Data Is Here" : "Load Again"}
      </Button>
    </div>
  );
}
