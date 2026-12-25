import { RivePlayer } from "@vera-ui/rive";
import avatars from "../avatars.riv?url";

export default function Example() {
  return (
    <RivePlayer
      src={avatars}
      label="A colleague with round glasses, blinking"
      className="w-60 max-w-full"
    />
  );
}
