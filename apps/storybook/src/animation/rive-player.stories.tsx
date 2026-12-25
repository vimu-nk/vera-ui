import { Button } from "@vera-ui/react";
import { type RiveHandle, RivePlayer } from "@vera-ui/rive";
import { useRef, useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import avatars from "./avatars.riv?url";
import stocks from "./stocks.riv?url";

const meta = preview.meta({
  title: "Animation/Rive Player",
  component: RivePlayer,
  parameters: { layout: "padded" },
  args: { src: avatars, className: "max-w-60" },
});

const ready = (at = 0) =>
  waitFor(
    () =>
      expect(document.querySelectorAll("[data-state]")[at]).toHaveAttribute("data-state", "ready"),
    { timeout: 8000 },
  );
/** How much of the picture is drawn, so a blank one is noticed. */
const drawn = () => {
  const canvas = document.querySelector("canvas") as HTMLCanvasElement;
  const paint = canvas.getContext("2d") as CanvasRenderingContext2D;
  const { data } = paint.getImageData(0, 0, canvas.width, canvas.height);
  return data.filter((value, index) => index % 4 === 3 && value > 0).length / (data.length / 4);
};

/** How blue the square at the top left of the sample is. */
const blueness = () => {
  const canvas = document.querySelector("canvas") as HTMLCanvasElement;
  const paint = canvas.getContext("2d") as CanvasRenderingContext2D;
  const spot = paint.getImageData(canvas.width * 0.06, canvas.height * 0.12, 1, 1);
  const [red = 0, , blue = 0] = spot.data;
  return blue - red;
};

/** It keeps moving, so after four seconds a Pause button appears. */
export const Default = meta.story({
  args: { label: "A colleague with round glasses, blinking" },
  play: async () => {
    await ready();
    await waitFor(() => expect(drawn()).toBeGreaterThan(0.6));
    const pause = await screen.findByRole("button", { name: /^Pause/ }, { timeout: 9000 });
    await userEvent.click(pause);
    await expect(await screen.findByRole("button", { name: /^Play/ })).toBeInTheDocument();
  },
});

/** The app sets things off, here with its own buttons. */
export const Reactions = meta.story({
  render: function Render(args) {
    const player = useRef<RiveHandle>(null);
    const [mood, setMood] = useState("No answer yet");
    return (
      <div className="flex w-60 flex-col items-center gap-4">
        <RivePlayer
          {...args}
          ref={player}
          artboard="Avatar 2"
          stateMachine="avatar2"
          label={`A colleague. ${mood}`}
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
  },
  play: async () => {
    await ready();
    await userEvent.click(screen.getByRole("button", { name: "Good" }));
    await expect(screen.getByRole("img", { name: "A colleague. They smile" })).toBeInTheDocument();
  },
});

/**
 * A designer gives a color in the file a name, and your app fills it in. In this sample from Rive
 * the square at the top left is called rootColor. It has Vera's blue here, and changes with the
 * theme.
 */
export const YourColors = meta.story({
  args: {
    src: stocks,
    ratio: 685 / 374,
    label: "Three prices going up and down",
    colors: { rootColor: "interactive" },
    className: "max-w-sm rounded-container",
  },
  play: async () => {
    await ready();
    await waitFor(() => expect(drawn()).toBeGreaterThan(0.9));
    await waitFor(() => expect(blueness()).toBeGreaterThan(80));
  },
});

/** Somebody who wants less motion sees a still picture and can still press Play. */
export const LessMotion = meta.story({
  args: { label: "A colleague with round glasses" },
  render: (args) => (
    <div data-motion="reduced">
      <RivePlayer {...args} />
    </div>
  ),
  play: async () => {
    await ready();
    await expect(await screen.findByRole("button", { name: /^Play/ })).toBeInTheDocument();
    await waitFor(() => expect(drawn()).toBeGreaterThan(0.6));
  },
});

/** The file is not there. A poster would show instead of these words. */
export const DidNotLoad = meta.story({
  args: { src: "/not-here.riv", ratio: 16 / 10 },
  play: async () => {
    await expect(
      await screen.findByText("This animation didn't load.", {}, { timeout: 8000 }),
    ).toBeInTheDocument();
  },
});
