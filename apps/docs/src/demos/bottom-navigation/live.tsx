import { Clock, House, MapPin } from "@phosphor-icons/react";
import { BottomNavigation } from "@vera-ui/react";
import { usePathname } from "your-router";

export default function Example() {
  const path = usePathname("/stops");
  return (
    <div className="relative h-40 w-80 max-w-full overflow-hidden border border-border-subtle-01">
      <p className="p-4 type-body-01">You are at {path}.</p>
      <BottomNavigation
        position="absolute"
        current={path}
        items={[
          { id: "/today", label: "Today", href: "/today", icon: House },
          {
            id: "/stops",
            label: "Stops",
            href: "/stops",
            icon: MapPin,
            count: 7,
            countLabel: "stops left",
          },
          { id: "/hours", label: "Hours", href: "/hours", icon: Clock },
        ]}
      />
    </div>
  );
}
