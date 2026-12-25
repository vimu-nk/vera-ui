import { TruncatedText } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="w-64 type-body-01">
      <TruncatedText lines={2}>
        The pump lost pressure twice during the night shift. We changed the seal and ran it for an
        hour, and it holds now.
      </TruncatedText>
    </div>
  );
}
