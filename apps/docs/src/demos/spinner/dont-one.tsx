import { Spinner } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="grid w-56 gap-2 rounded-container border border-border-subtle-01 bg-layer-01 p-3">
      {["Regular Hours", "Overtime", "Night Shift"].map((name) => (
        <div key={name} className="flex items-center justify-between type-body-01">
          {name}
          <Spinner size="sm" label={`Loading ${name}`} />
        </div>
      ))}
    </div>
  );
}
