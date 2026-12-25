import { SignatureImage } from "@vera-ui/signature";
import { inkOf } from "../ink";

export default function Example() {
  return (
    <SignatureImage value={inkOf(3)} label="Signature of Nicole Parker" play className="h-24" />
  );
}
