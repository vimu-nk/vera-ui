import { Card, CardGrid } from "@vera-ui/react";
import { rooms, vans } from "../pictures";

export default function Example() {
  return (
    <CardGrid label="Pictures" minWidth={240}>
      <Card title="Open House in May" image={rooms.board} imageRatio="16/7" />
      <Card title="Delivery Van 4" image={vans.blue} imageRatio="1/1" />
    </CardGrid>
  );
}
