import { Breadcrumbs } from "@vera-ui/react";

export default function Example() {
  return (
    <Breadcrumbs
      items={[
        { label: "Depots", href: "/depots" },
        {
          label: "Albany",
          href: "/depots/albany",
          siblings: [
            { label: "Camden", href: "/depots/camden" },
            { label: "Providence", href: "/depots/providence" },
            { label: "Burlington", href: "/depots/burlington" },
          ],
        },
        { label: "Bay 3" },
      ]}
    />
  );
}
