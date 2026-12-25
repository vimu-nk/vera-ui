import { SignOff } from "@vera-ui/signature";

export default function Example() {
  return (
    <SignOff
      title="Laptop Agreement"
      statement="I received a laptop (VW-004824) and a charger in working order. I will bring both back on my last day."
      defaultName="Nicole Parker"
      headingLevel={3}
      onSign={(record) => record}
      className="w-120 max-w-full"
    />
  );
}
