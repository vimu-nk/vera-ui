import { SignOff } from "@vera-ui/signature";

export default function Example() {
  return (
    <SignOff
      title="Overtime in December"
      statement="I agree to work four extra hours each Saturday in December, paid at one and a half times my rate."
      defaultName="Scott Foster"
      headingLevel={4}
      onSign={(record) => record}
      onDecline={(record) => record}
      className="w-120 max-w-full"
    />
  );
}
