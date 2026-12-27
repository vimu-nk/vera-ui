import { FileUpload } from "@vera-ui/react";

export default function Example() {
  return (
    <FileUpload
      aria-label="Profile Photo"
      className="w-60"
      accept="image/*"
      multiple={false}
      hint="Square, exactly 512 by 512 pixels."
    />
  );
}
