import { Funnel, MagnifyingGlassMinus, MagnifyingGlassPlus } from "@phosphor-icons/react";
import { Icon, Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from "@vera-ui/react";

export default function Example() {
  return (
    <Toolbar aria-label="Floor Plan Tools" framed>
      <ToolbarGroup>
        <ToolbarButton iconOnly tooltip="Zoom In" shortcut={["+"]}>
          <Icon icon={MagnifyingGlassPlus} />
        </ToolbarButton>
        <ToolbarButton iconOnly tooltip="Zoom Out" shortcut={["-"]}>
          <Icon icon={MagnifyingGlassMinus} />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton startIcon={<Icon icon={Funnel} />}>Filter Desks</ToolbarButton>
    </Toolbar>
  );
}
