import { Button } from "@vera-ui/react";
import { type RiveHandle, RivePlayer } from "@vera-ui/rive";
import { useRef, useState } from "react";
import avatars from "../avatars.riv?url";

export default function Example() {
  const player = useRef<RiveHandle>(null);
  const [mood, setMood] = useState("No answer yet");
  return (
    <div className="flex w-60 max-w-full flex-col items-center gap-4">
      <RivePlayer
        ref={player}
        src={avatars}
        artboard="Avatar 2"
        stateMachine="avatar2"
        label={`A colleague. ${mood}`}
        className="w-full"
      />
      <p className="type-body-01 text-text-primary">How was your first week?</p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            player.current?.fire("isHappy");
            setMood("They smile");
          }}
        >
          Good
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            player.current?.fire("isSad");
            setMood("They look sad");
          }}
        >
          Not So Good
        </Button>
      </div>
    </div>
  );
}
