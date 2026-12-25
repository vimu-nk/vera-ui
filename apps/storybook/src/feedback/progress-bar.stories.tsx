import { Button, ProgressBar } from "@vera-ui/react";
import { useEffect, useState } from "react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Progress Bar",
  component: ProgressBar,
  args: {
    label: "Importing Employees",
    value: 45,
    description: "1,080 of 2,400 rows · About 2 min left",
  },
  render: (args) => (
    <div className="w-96 max-w-full">
      <ProgressBar {...args} />
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar", { name: "Importing Employees" })).toHaveAttribute(
      "aria-valuenow",
      "45",
    );
  },
});

export const States = meta.story({
  render: () => (
    <div className="flex w-96 max-w-full flex-col gap-6">
      <ProgressBar label="Generating Pay Stubs" value={72} />
      <ProgressBar label="Checking Results" value={null} description="This can take a minute." />
      <ProgressBar
        label="Import Finished"
        value={100}
        status="success"
        description="2,400 rows added."
      />
      <ProgressBar
        label="Import Stopped"
        value={62}
        status="error"
        description="Row 1,488 has an invalid date."
      />
    </div>
  ),
});

export const Segmented = meta.story({
  name: "Segmented Style",
  render: () => (
    <div className="flex w-96 max-w-full flex-col gap-6">
      <ProgressBar label="Forced With the Prop" value={64} segmented />
      <div data-meter-style="segmented" className="flex flex-col gap-6">
        <ProgressBar label="App-Wide Setting" value={35} size="lg" />
        <ProgressBar label="Solid Even Here" value={80} segmented={false} />
      </div>
    </div>
  ),
});

export const Ring = meta.story({
  name: "Ring for Tight Spaces",
  render: () => (
    <div className="flex flex-col gap-4">
      <ProgressBar shape="ring" label="Uploading Contract.pdf" value={40} />
      <ProgressBar shape="ring" label="Syncing" value={null} />
      <ProgressBar shape="ring" label="Uploaded" value={100} status="success" />
      <ProgressBar shape="ring" label="Upload Failed" value={30} status="error" />
    </div>
  ),
});

export const Running = meta.story({
  name: "Running",
  render: () => {
    const [value, setValue] = useState(0);
    const [run, setRun] = useState(0);
    useEffect(() => {
      if (run === 0) return;
      setValue(0);
      const timer = setInterval(() => setValue((v) => Math.min(100, v + 7)), 250);
      return () => clearInterval(timer);
    }, [run]);
    return (
      <div className="flex w-96 max-w-full flex-col gap-4">
        <ProgressBar
          label="Sending Report Cards"
          value={value}
          status={value >= 100 ? "success" : "active"}
          description={`${Math.round((value / 100) * 412)} of 412 sent`}
        />
        <Button
          size="sm"
          variant="secondary"
          className="self-start"
          onClick={() => setRun((r) => r + 1)}
        >
          Start
        </Button>
      </div>
    );
  },
});
