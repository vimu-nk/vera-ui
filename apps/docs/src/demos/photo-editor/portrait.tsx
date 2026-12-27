import { PhotoEditor, type PortraitLook } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [look, setLook] = useState<PortraitLook>();
  return (
    <PhotoEditor
      name="Nicole Parker"
      onSave={() => setLook(undefined)}
      portrait={look}
      onSavePortrait={setLook}
      onRemove={() => setLook(undefined)}
    />
  );
}
