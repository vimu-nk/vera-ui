import { Bell, Truck } from "@phosphor-icons/react";
import { Icon } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex items-center gap-6">
      {/* Beside words it is a picture only, so screen readers skip it. */}
      <span className="flex items-center gap-2 type-body-01">
        <Icon icon={Truck} />4 vans on the road
      </span>
      {/* Alone it needs words of its own. */}
      <Icon icon={Bell} size="lg" label="3 new alerts" />
    </div>
  );
}
