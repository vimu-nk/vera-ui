import { PushPin } from "@phosphor-icons/react";
import { ToggleButton } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ToggleButton icon={PushPin}>Pin Column</ToggleButton>
      <ToggleButton icon={PushPin} defaultPressed>
        Pin Column
      </ToggleButton>
      <ToggleButton icon={PushPin} variant="ghost">
        Pin Column
      </ToggleButton>
      <ToggleButton icon={PushPin} disabled>
        Pin Column
      </ToggleButton>
    </div>
  );
}
