import { Tree } from "@vera-ui/react";

export default function Example() {
  return (
    <Tree
      label="Warehouse"
      className="w-72"
      items={[
        { id: "a", label: "Aisle A", hasChildren: true },
        { id: "b", label: "Aisle B", hasChildren: true },
      ]}
      loadChildren={async (aisle) => {
        await new Promise((resolve) => setTimeout(resolve, 900));
        return ["1", "2", "3"].map((shelf) => ({
          id: `${aisle.id}${shelf}`,
          label: `Shelf ${aisle.id.toUpperCase()}${shelf}`,
        }));
      }}
    />
  );
}
