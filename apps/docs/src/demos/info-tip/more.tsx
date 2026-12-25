import { InfoTip } from "@vera-ui/react";

export default function Example() {
  return (
    <p className="flex items-center gap-1 type-heading-compact-01">
      Staff Turnover
      <InfoTip label="About Staff Turnover" title="Staff Turnover" href="#do-and-dont">
        How many people left in a year, out of 100 who work here. 12 is usual for a warehouse.
      </InfoTip>
    </p>
  );
}
