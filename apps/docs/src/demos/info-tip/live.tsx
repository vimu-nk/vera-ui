import { InfoTip } from "@vera-ui/react";

export default function Example() {
  return (
    <p className="flex items-center gap-1 type-heading-compact-01">
      Gross Pay
      <InfoTip label="About Gross Pay">Everything you earned, before tax and insurance.</InfoTip>
    </p>
  );
}
