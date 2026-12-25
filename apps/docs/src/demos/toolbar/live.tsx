import {
  ArrowClockwise,
  ArrowCounterClockwise,
  DownloadSimple,
  Funnel,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  Printer,
  Trash,
} from "@phosphor-icons/react";
import { Toolbar, type ToolbarAction } from "@vera-ui/react";

const actions: ToolbarAction[] = [
  { id: "undo", label: "Undo", icon: ArrowCounterClockwise, group: "history" },
  { id: "redo", label: "Redo", icon: ArrowClockwise, group: "history" },
  { id: "filter", label: "Filter", icon: Funnel, showLabel: true, group: "view" },
  { id: "in", label: "Zoom In", icon: MagnifyingGlassPlus, group: "zoom" },
  { id: "out", label: "Zoom Out", icon: MagnifyingGlassMinus, group: "zoom" },
  { id: "download", label: "Download", icon: DownloadSimple, group: "share" },
  { id: "print", label: "Print", icon: Printer, shortcut: ["mod", "p"], group: "share" },
  { id: "delete", label: "Delete Report", icon: Trash, tone: "danger", group: "danger" },
];

export default function Example() {
  return (
    // Drag the bottom-right corner: actions that don't fit move into the More menu.
    <div className="w-[30rem] min-w-28 max-w-full resize-x overflow-hidden pb-3">
      <Toolbar aria-label="Report Tools" actions={actions} framed />
    </div>
  );
}
