import { Play } from "@phosphor-icons/react";
import { Button, Icon } from "@vera-ui/react";
import { type ReactElement, useState } from "react";

function Track({ on, easing, duration }: { on: boolean; easing: string; duration: string }) {
  return (
    <div className="relative h-8 rounded-control bg-layer-sunken">
      <div
        className="absolute inset-y-1 w-10 rounded-tag bg-interactive reduced-motion:transition-none"
        style={{
          left: on ? "calc(100% - 2.75rem)" : "0.25rem",
          transition: `left var(--vera-duration-${duration}) var(--vera-easing-${easing})`,
        }}
      />
    </div>
  );
}

function Tracks({
  rows,
}: {
  rows: readonly { name: string; use: string; easing: string; duration: string }[];
}): ReactElement {
  const [on, setOn] = useState(false);
  return (
    <div className="my-6">
      <Button variant="secondary" startIcon={<Icon icon={Play} />} onClick={() => setOn(!on)}>
        Play
      </Button>
      <div className="mt-4 flex flex-col gap-4">
        {rows.map(({ name, use, easing, duration }) => (
          <div
            key={name}
            className="grid items-center gap-x-6 gap-y-1 md:grid-cols-[17rem_minmax(0,1fr)]"
          >
            <div>
              <code className="bg-transparent p-0 type-code-02">{name}</code>
              <div className="type-helper-01 text-text-secondary">{use}</div>
            </div>
            <Track on={on} easing={easing} duration={duration} />
          </div>
        ))}
      </div>
    </div>
  );
}

export const Durations = (): ReactElement => (
  <Tracks
    rows={[
      ["fast-01", "70 ms: a color under the mouse"],
      ["fast-02", "110 ms: a press, a check mark, a small button"],
      ["moderate-01", "150 ms: a menu, a tooltip, a sliding thumb"],
      ["moderate-02", "240 ms: a dialog, a drawer, a folded panel"],
      ["slow-01", "400 ms: a chart drawing itself"],
      ["slow-02", "700 ms: a background fading, seldom used"],
    ].map(([name = "", use = ""]) => ({
      name: `duration-${name}`,
      use,
      easing: "productive-standard",
      duration: name,
    }))}
  />
);

export const Curves = (): ReactElement => (
  <Tracks
    rows={[
      ["productive-standard", "Moving from one place to another"],
      ["productive-enter", "Coming in: fast first, then it settles"],
      ["productive-exit", "Leaving: it speeds up and is gone"],
      ["expressive-enter", "A moment worth noticing, such as a finished task"],
    ].map(([name = "", use = ""]) => ({
      name: `ease-${name}`,
      use,
      easing: name,
      duration: "slow-01",
    }))}
  />
);
