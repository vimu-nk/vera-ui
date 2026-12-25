import { Card, CardGrid } from "@vera-ui/react";
import { useState } from "react";
import { rooms } from "../pictures";

const all = [
  { id: "1", title: "Meeting Room 1", image: rooms.one, seats: 6 },
  { id: "2", title: "Meeting Room 2", image: rooms.two, seats: 10 },
  { id: "3", title: "Board Room", image: rooms.board, seats: 16 },
];

export default function Example() {
  const [chosen, setChosen] = useState(["2"]);
  return (
    <CardGrid label="Meeting Rooms" minWidth={180}>
      {all.map((room) => (
        <Card
          key={room.id}
          title={room.title}
          image={room.image}
          description={`Up to ${room.seats} people.`}
          selected={chosen.includes(room.id)}
          onSelectedChange={(on) =>
            setChosen(on ? [...chosen, room.id] : chosen.filter((id) => id !== room.id))
          }
        />
      ))}
    </CardGrid>
  );
}
