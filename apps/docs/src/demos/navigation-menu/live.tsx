import { NavigationMenu } from "@vera-ui/react";
import { usePathname } from "your-router";

export default function Example() {
  const path = usePathname();
  return (
    <NavigationMenu
      surface="page"
      current={path}
      items={[
        { id: "/orders", label: "Orders", href: "/orders" },
        {
          id: "people",
          label: "People",
          columns: [
            {
              links: [
                {
                  id: "/employees",
                  label: "Employees",
                  href: "/employees",
                  description: "Who works here, and where",
                },
                {
                  id: "/leave",
                  label: "Leave",
                  href: "/leave",
                  description: "Who is away, and until when",
                },
                {
                  id: "/training",
                  label: "Training",
                  href: "/training",
                  description: "Courses and licenses",
                },
              ],
            },
          ],
        },
      ]}
    />
  );
}
