import { RivePlayer } from "@vera-ui/rive";
import stocks from "../stocks.riv?url";

export default function Example() {
  return (
    <RivePlayer
      src={stocks}
      ratio={685 / 374}
      label="Three prices going up and down"
      colors={{ rootColor: "interactive" }}
      className="w-96 max-w-full rounded-container"
    />
  );
}
