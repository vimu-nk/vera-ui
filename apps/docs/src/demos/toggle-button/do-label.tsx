import { SpeakerSlash } from "@phosphor-icons/react";
import { ToggleButton } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex gap-2">
      <ToggleButton icon={SpeakerSlash}>Mute</ToggleButton>
      <ToggleButton icon={SpeakerSlash} defaultPressed>
        Mute
      </ToggleButton>
    </div>
  );
}
