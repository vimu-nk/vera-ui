import { FloorPlan } from "@vera-ui/react";
import { useState } from "react";
import { office, TODAY, bookings as today, ZONE } from "../planning";

export default function Example() {
  const [bookings, setBookings] = useState(today);
  return (
    <FloorPlan
      label="New York Office"
      floors={[office]}
      bookings={bookings}
      timeZone={ZONE}
      defaultDate={TODAY}
      defaultHour={10}
      defaultLength={120}
      onBook={({ place, start, end }) =>
        setBookings([
          ...bookings,
          { id: `${place.id}-${start}`, place: place.id, start, end, title: "You", mine: true },
        ])
      }
      onCancel={(booking) => setBookings(bookings.filter((each) => each !== booking))}
    />
  );
}
