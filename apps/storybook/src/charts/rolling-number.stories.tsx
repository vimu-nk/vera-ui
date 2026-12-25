import { Button, RollingNumber } from "@vera-ui/react";
import { useEffect, useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Charts and Metrics/Rolling Number",
  component: RollingNumber,
  args: { value: 1284, className: "type-metric-03" },
});

function Containers() {
  const [count, setCount] = useState(1284);
  return (
    <div className="flex flex-col items-start gap-4">
      <RollingNumber value={count} className="type-metric-03" />
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setCount((now) => now + 1)}>
          Add 1
        </Button>
        <Button variant="secondary" onClick={() => setCount((now) => now + 137)}>
          Add 137
        </Button>
        <Button variant="secondary" onClick={() => setCount((now) => Math.max(0, now - 1000))}>
          Take Away 1,000
        </Button>
        <Button variant="secondary" onClick={() => setCount((now) => now * 10)}>
          Times 10
        </Button>
      </div>
    </div>
  );
}

export const Default = meta.story({
  render: () => <Containers />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Take Away 1,000" }));
    await expect(canvas.getByText("284")).toBeInTheDocument();
    // The thousands and their comma close up, and only then are they taken away.
    await waitFor(() =>
      expect(canvasElement.querySelectorAll("[aria-hidden] > .relative")).toHaveLength(3),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Times 10" }));
    await expect(canvas.getByText("2,840")).toBeInTheDocument();
  },
});

function Payments() {
  const [total, setTotal] = useState(12_480_500);
  return (
    <div className="flex flex-col items-start gap-4">
      <RollingNumber value={total} type="currency" className="type-metric-03" />
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => setTotal((now) => now + 86_250)}>
          Add a Payment
        </Button>
        <Button variant="secondary" onClick={() => setTotal((now) => now - 140_000)}>
          Refund One
        </Button>
      </div>
    </div>
  );
}

export const Money = meta.story({
  render: () => <Payments />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add a Payment" }));
    await expect(canvas.getByText(/12,566,750/)).toBeInTheDocument();
  },
});

function Live() {
  const [moves, setMoves] = useState(8_962);
  const [running, setRunning] = useState(true);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(
      () => setMoves((now) => now + 1 + Math.floor(Math.random() * 6)),
      1400,
    );
    return () => clearInterval(timer);
  }, [running]);
  return (
    <div className="flex flex-col items-start gap-4">
      <div>
        <RollingNumber value={moves} className="type-metric-03" />
        <div className="type-helper-01 text-text-secondary">Containers Moved Today</div>
      </div>
      <Button variant="secondary" onClick={() => setRunning(!running)}>
        {running ? "Pause" : "Carry On"}
      </Button>
    </div>
  );
}

/** Numbers that change by themselves need a way to stop them. */
export const LiveCount = meta.story({ render: () => <Live /> });

/** `startFrom` rolls the number up the first time it comes into view. */
export const FirstTimeSeen = meta.story({
  render: () => {
    const [round, setRound] = useState(0);
    return (
      <div className="flex flex-col items-start gap-4">
        <RollingNumber
          key={round}
          value={0.942}
          startFrom={0.1}
          type="percent"
          decimals={1}
          className="type-metric-03"
        />
        <Button variant="secondary" onClick={() => setRound(round + 1)}>
          Play Again
        </Button>
      </div>
    );
  },
});
