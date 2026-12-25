import { Button } from "@vera-ui/react";
import motion from "@vera-ui/tokens/tokens/motion.json";
import { type ReactElement, useState } from "react";
import preview from "../../.storybook/preview";
import { Page, Section, Token } from "./swatch";

const meta = preview.meta({
  title: "Foundations/Motion",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
});

const durations = Object.entries(motion.duration)
  .filter(([k]) => !k.startsWith("$"))
  .map(([k, t]) => [k, (t as { $value: { value: number } }).$value.value] as const);

const easings = [
  ["productive.standard", "Everyday controls: quick and efficient"],
  ["productive.enter", "Things appearing"],
  ["productive.exit", "Things leaving"],
  ["expressive.standard", "First-time moments, empty states, celebrations"],
  ["expressive.enter", "Expressive entrance"],
  ["expressive.exit", "Expressive exit"],
] as const;

const springs = Object.entries(motion.spring).map(([k, s]) => ({
  name: k,
  use: s.$description,
  stiffness: s.stiffness.$value,
  damping: s.damping.$value,
}));

function Track({
  easing,
  duration,
  on,
}: {
  easing: string;
  duration: string;
  on: boolean;
}): ReactElement {
  return (
    <div className="relative h-8 rounded-control bg-layer-02">
      <div
        className="absolute top-1 size-6 rounded-control bg-interactive reduced-motion:transition-none"
        style={{
          left: on ? "calc(100% - 1.75rem)" : "0.25rem",
          transitionProperty: "left",
          transitionTimingFunction: `var(--vera-easing-${easing.replace(".", "-")})`,
          transitionDuration: `var(--vera-duration-${duration})`,
        }}
      />
    </div>
  );
}

function MotionDemo(): ReactElement {
  const [on, setOn] = useState(false);
  return (
    <Page
      title="Motion"
      lead="Two modes, like IBM Carbon: productive for everyday controls and expressive for big moments. Springs drive gestures and sheets, with a gentle bounce only for physical moments. The Motion switch in the toolbar shows reduced motion, where moves become short fades."
    >
      <div>
        <Button onClick={() => setOn((v) => !v)}>Play All</Button>
      </div>
      <Section title="Easing curves" note="Each one runs at slow-01 (400ms) so you can compare.">
        <div className="flex flex-col gap-4">
          {easings.map(([name, note]) => (
            <div key={name} className="grid grid-cols-[18rem_1fr] items-center gap-4">
              <div>
                <div className="type-body-compact-01">{note}</div>
                <Token>ease-{name.replace(".", "-")}</Token>
              </div>
              <Track easing={name} duration="slow-01" on={on} />
            </div>
          ))}
        </div>
      </Section>
      <Section title="Durations" note="All with the productive standard curve.">
        <div className="flex flex-col gap-4">
          {durations.map(([name, ms]) => (
            <div key={name} className="grid grid-cols-[18rem_1fr] items-center gap-4">
              <div>
                <div className="type-body-compact-01 tabular-nums">{ms}ms</div>
                <Token>duration-{name}</Token>
              </div>
              <Track easing="productive.standard" duration={name} on={on} />
            </div>
          ))}
        </div>
      </Section>
      <Section
        title="Springs"
        note="For Motion (the animation library): stiffness and damping. Lower damping means more bounce."
      >
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
          {springs.map((s) => (
            <div
              key={s.name}
              className="rounded-container border border-border-subtle-01 bg-layer-01 p-4"
            >
              <Token>spring.{s.name}</Token>
              <div className="mt-1 type-code-01">
                stiffness {s.stiffness} · damping {s.damping}
              </div>
              <p className="mt-2 type-helper-01 text-text-secondary">{s.use}</p>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  );
}

export const Tokens = meta.story({ render: () => <MotionDemo /> });
