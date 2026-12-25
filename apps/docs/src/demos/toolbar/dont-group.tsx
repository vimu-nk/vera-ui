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
          { id: "bold", label: "Bold", icon: TextB },
          { id: "undo", label: "Undo", icon: ArrowCounterClockwise },
          { id: "print", label: "Print", icon: Printer },
          { id: "italic", label: "Italic", icon: TextItalic },
          { id: "redo", label: "Redo", icon: ArrowClockwise },
        ]}
      />
    </div>
  );
}
