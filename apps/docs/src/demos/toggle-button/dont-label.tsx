import { SpeakerHigh, SpeakerSlash } from "@phosphor-icons/react";
import { ToggleButton } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [muted, setMuted] = useState(true);
  return (
    <ToggleButton
      icon={muted ? SpeakerHigh : SpeakerSlash}
      pressed={muted}
      onPressedChange={setMuted}
    >
      {muted ? "Unmute" : "Mute"}
    </ToggleButton>
  );
}
