import { PencilSimple, Trash } from "@phosphor-icons/react";
import { IconButton } from "@vera-ui/react";

const vehicles = [
  { plate: "BCL-9021", bay: "Bay 2" },
  { plate: "DUH-9373", bay: "Bay 5" },
];

export default function Example() {
  return (
    <ul className="w-80 max-w-full divide-y divide-border-subtle-01">
      {vehicles.map(({ plate, bay }) => (
        <li key={plate} className="flex items-center gap-1 py-2">
          <div className="min-w-0 flex-1">
            <div className="type-heading-compact-01">{plate}</div>
            <div className="type-helper-01 text-text-secondary">{bay}</div>
          </div>
          {/* The label says which vehicle. The tooltip can stay short. */}
          <IconButton icon={PencilSimple} label={`Edit ${plate}`} tooltip="Edit" />
          <IconButton
            icon={Trash}
            label={`Remove ${plate}`}
            tooltip="Remove"
            variant="danger-quiet"
          />
        </li>
      ))}
    </ul>
  );
}
