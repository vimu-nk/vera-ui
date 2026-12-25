import { CodeScanner, ScanList, useScanList } from "@vera-ui/barcodes";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { pretendCamera } from "./camera";
import { order } from "./data";

const meta = preview.meta({
  title: "Barcodes and Labels/Scan List",
  component: ScanList,
  parameters: { layout: "padded" },
});

const halfway = {
  counts: { drill: 4, gloves: 3, tape: 3, paper: 12 },
  extras: { "LT-90417": 1 },
};

function OrderCheck() {
  const list = useScanList({ items: order, defaultValue: halfway });
  return (
    <ScanList title="Order PO-2281" list={list} noun={["piece", "pieces"]} className="max-w-lg" />
  );
}

/** What is here, what is missing, what does not belong. Each mark is one piece. */
export const Halfway = meta.story({
  render: () => <OrderCheck />,
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "One More of Work Gloves, Size 9" }));
    await expect(screen.getByText("2 to Find")).toBeVisible();
    await settled();
  },
});

const passing = pretendCamera([
  { kind: "ean13", value: "9521234543213", title: "Drill Bits, 10 Pieces", tilt: -6 },
  { kind: "ean13", value: "9521234500018", title: "Work Gloves, Size 9", tilt: 9 },
  // The same product number, on the outer box, in a GS1 code with its batch.
  { kind: "gs1-datamatrix", value: "(01)09521234500025(10)Y-114", title: "Marking Tape", tilt: -3 },
  { kind: "code128", value: "LT-90417", title: "Return to Lansdowne Traders", tilt: 5 },
  { kind: "code128", value: "VW-004822", title: "Pallet Scale", tilt: -10 },
]);

function WithScanner() {
  const list = useScanList({ items: order });
  return (
    <div className="grid items-start gap-5 md:grid-cols-2">
      <CodeScanner label="Scan the Boxes" onScan={list.scan} source={passing} />
      <ScanList
        title="Order PO-2281"
        list={list}
        noun={["piece", "pieces"]}
        className="max-h-[560px]"
      />
    </div>
  );
}

/** Beside the camera. Watch the boxes go by: every scan lands in its row. */
export const BesideTheCamera = meta.story({
  render: () => <WithScanner />,
  play: async () => {
    const list = within(screen.getByRole("region", { name: "Order PO-2281" }));
    await waitFor(() => expect(list.getByText(/Drill Bits, 10 Pieces, 1 of 4/)).toBeVisible(), {
      timeout: 15_000,
    });
    await userEvent.click(list.getByRole("button", { name: "Undo" }));
    await expect(list.queryByText("3 to Find")).not.toBeInTheDocument();
  },
});

function Empty() {
  const list = useScanList({
    items: order,
    defaultValue: {
      counts: Object.fromEntries(order.map(({ id, quantity }) => [id, quantity])),
      extras: {},
    },
  });
  return <ScanList title="Order PO-2281" list={list} className="max-w-lg" />;
}

/** Nothing left under Missing: the words say so, and nothing jumps. */
export const Complete = meta.story({
  render: () => <Empty />,
  play: async () => {
    await userEvent.click(screen.getByRole("radio", { name: /Missing/ }));
    await waitFor(() =>
      expect(screen.getByText("Nothing is missing. Everything is here.")).toBeVisible(),
    );
    await settled();
  },
});
