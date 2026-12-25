import { FloatingActionButton } from "@vera-ui/react";

const trips = [
  "Baltimore to Atlantic City",
  "Albany to New York",
  "New York to Yonkers",
  "Portland to Portsmouth",
];

export default function Example() {
  return (
    <div className="relative h-72 w-72 max-w-full overflow-hidden rounded-overlay border border-border-subtle-01 bg-layer-01">
      <h3 className="p-4 pb-2 type-heading-02">Today's Trips</h3>
      <ul className="divide-y divide-border-subtle-01 px-4 type-body-01">
        {trips.map((trip) => (
          <li key={trip} className="py-3">
            {trip}
          </li>
        ))}
      </ul>
      <FloatingActionButton label="New Trip" position="absolute" showOn="always" />
    </div>
  );
}
