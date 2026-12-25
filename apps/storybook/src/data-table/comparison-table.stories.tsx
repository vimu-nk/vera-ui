import { Button, ComparisonTable, FormatProvider, Lozenge } from "@vera-ui/react";
import { useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { type Van, vanFacts, vans } from "./data-round-two";

const meta = preview.meta({
  title: "Data Table/Comparison Table",
  component: ComparisonTable,
  parameters: { layout: "padded" },
});

function Vehicles({ only, start = 3 }: { only?: boolean; start?: number }) {
  const [chosen, setChosen] = useState<readonly Van[]>(vans.slice(0, start));
  const left = vans.filter((van) => !chosen.includes(van));
  return (
    <FormatProvider>
      <ComparisonTable<Van>
        label="Delivery Trucks"
        items={chosen}
        itemId={(van) => van.id}
        itemName={(van) => van.name}
        itemHeader={(van) =>
          van.id === "npr" ? <Lozenge tone="info">In Our Fleet</Lozenge> : null
        }
        itemAction={(van) => (
          <Button size="sm" variant={van.id === "canter" ? "primary" : "secondary"}>
            Ask for a Quote
          </Button>
        )}
        facts={vanFacts}
        defaultOnlyDifferences={only}
        onRemove={(van) => setChosen(chosen.filter((each) => each !== van))}
        onAdd={left[0] ? () => setChosen([...chosen, left[0] as Van]) : undefined}
        addLabel="Add a Truck"
      />
    </FormatProvider>
  );
}

/**
 * Two to five records side by side. Facts that differ are tinted, the better value has a mark, and
 * columns can be taken out or added.
 */
export const Default = meta.story({
  render: () => <Vehicles />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Remove Ford Cargo 750" }));
    await expect(canvas.queryByText("Ford Cargo 750")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Add a Truck" }));
    await expect(await canvas.findByRole("columnheader", { name: /Ford Cargo/ })).toBeVisible();
  },
});

/** Hides what is the same for all, so only the choice itself is left. */
export const OnlyDifferences = meta.story({
  render: () => <Vehicles only />,
  play: async ({ canvas }) => {
    await expect(canvas.queryByText("Seats")).toBeNull();
    await userEvent.click(canvas.getByRole("switch", { name: "Show Only Differences" }));
    await waitFor(() => expect(canvas.getAllByText("Seats")[0]).toBeInTheDocument());
    await userEvent.click(canvas.getByRole("switch", { name: "Show Only Differences" }));
    await waitFor(() => Promise.all(document.getAnimations().map((each) => each.finished)));
  },
});

/** On a phone each fact goes above its values, so two records still fit side by side. */
export const OnAPhone = meta.story({
  render: () => (
    <div className="w-90 max-w-full">
      <Vehicles start={2} />
    </div>
  ),
});
