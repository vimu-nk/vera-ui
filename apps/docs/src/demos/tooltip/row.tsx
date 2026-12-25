import { ListBullets, TextB, TextItalic } from "@phosphor-icons/react";
import { IconButton } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex gap-1">
      <IconButton icon={TextB} label="Bold" />
      <IconButton icon={TextItalic} label="Italic" />
      <IconButton icon={ListBullets} label="List" />
    </div>
  );
}
