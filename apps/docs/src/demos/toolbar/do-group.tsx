import {
  ArrowClockwise,
  ArrowCounterClockwise,
  Printer,
  TextB,
  TextItalic,
} from "@phosphor-icons/react";
import { Toolbar } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="w-60">
      <Toolbar
        aria-label="Letter Tools"
        framed
        actions={[
          { id: "undo", label: "Undo", icon: ArrowCounterClockwise, group: "history" },
          { id: "redo", label: "Redo", icon: ArrowClockwise, group: "history" },
          { id: "bold", label: "Bold", icon: TextB, group: "text" },
          { id: "italic", label: "Italic", icon: TextItalic, group: "text" },
          { id: "print", label: "Print", icon: Printer, group: "share" },
        ]}
      />
    </div>
  );
}
