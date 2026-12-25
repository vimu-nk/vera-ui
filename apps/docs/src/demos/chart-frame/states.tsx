import { ChartFrame } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <ChartFrame title="Loading" state="loading" height={180}>
        {null}
      </ChartFrame>
      <ChartFrame title="Nothing Yet" state="empty" height={180}>
        {null}
      </ChartFrame>
      <ChartFrame title="No Match" state="no-match" height={180} onClearFilters={() => {}}>
        {null}
      </ChartFrame>
      <ChartFrame title="Failed" state="error" height={180} onRetry={() => {}}>
        {null}
      </ChartFrame>
    </div>
  );
}
