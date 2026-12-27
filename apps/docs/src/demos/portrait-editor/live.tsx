import { PortraitEditor, type PortraitLook } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [look, setLook] = useState<PortraitLook>();
  return <PortraitEditor name="Nicole Parker" value={look} onValueChange={setLook} />;
}
