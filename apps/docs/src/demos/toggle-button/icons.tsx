import { TextB, TextItalic, TextUnderline } from "@phosphor-icons/react";
import { ToggleButton, Toolbar, ToolbarGroup } from "@vera-ui/react";

export default function Example() {
  return (
    <Toolbar aria-label="Text Formatting" framed>
      <ToolbarGroup>
        <ToggleButton icon={TextB} iconOnly variant="ghost" shortcut={["mod", "b"]} defaultPressed>
          Bold
        </ToggleButton>
        <ToggleButton icon={TextItalic} iconOnly variant="ghost" shortcut={["mod", "i"]}>
          Italic
        </ToggleButton>
        <ToggleButton icon={TextUnderline} iconOnly variant="ghost" shortcut={["mod", "u"]}>
          Underline
        </ToggleButton>
      </ToolbarGroup>
    </Toolbar>
  );
}
