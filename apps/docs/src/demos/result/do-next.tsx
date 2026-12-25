import { Result } from "@vera-ui/react";

export default function Example() {
  return (
    <Result status="success" title="Claim Handed In" focusOnMount={false} headingLevel={3}>
      Martin Gardner checks it by Friday. You get an email either way.
    </Result>
  );
}
