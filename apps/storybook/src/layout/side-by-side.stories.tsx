import { Receipt } from "@phosphor-icons/react";
import {
  CodeSnippet,
  EmptyState,
  KeyValueList,
  Prose,
  ResizablePanels,
  SplitView,
  type SplitViewProps,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { invoices } from "./data";
import { invoiceColumns, Rows } from "./views";

const meta = preview.meta({
  title: "Layout/Split View and Resizable Panels",
  component: SplitView,
  parameters: { layout: "padded" },
  args: { columns: [], onClose: () => {} },
});

const settled = () =>
  waitFor(() =>
    expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
  );

function Example({
  start = [],
  ...rest
}: { start?: string[] } & Partial<SplitViewProps>): ReactElement {
  const [open, setOpen] = useState(start);
  const columns = invoiceColumns(open, setOpen);
  return (
    <SplitView
      className="md:h-[36rem]"
      empty={
        <EmptyState size="sm" icon={Receipt} title="No Invoice Open" headingLevel={3}>
          Choose one from the list to see it here.
        </EmptyState>
      }
      {...rest}
      columns={columns}
      onClose={(id) => setOpen(open.slice(0, columns.findIndex((each) => each.id === id) - 1))}
    />
  );
}

/** The list with the chosen record beside it. The list stays put, so people can go down it. */
export const Default = meta.story({
  render: () => <Example start={["2087"]} />,
  play: async () => {
    const list = screen.getByRole("region", { name: "All Invoices" });
    await userEvent.click(within(list).getByRole("button", { name: /Invoice 2085/ }));
    await settled();
    await expect(screen.getByRole("region", { name: "Invoice 2085" })).toBeVisible();
    await expect(list).toBeVisible();
    await settled();
  },
});

/** Nothing chosen yet. */
export const NothingOpen = meta.story({ render: () => <Example /> });

/** One more level: the customer of the invoice. Close it, or expand one to use all the room. */
export const ThreeLevels = meta.story({
  render: () => <Example start={["2087", "customer"]} />,
  play: async () => {
    const customer = screen.getByRole("region", { name: "Lansdowne Traders" });
    await userEvent.click(
      within(customer).getByRole("button", { name: "Expand Lansdowne Traders" }),
    );
    await expect(screen.queryByRole("region", { name: "Invoice 2087" })).toBeNull();
    await userEvent.click(within(customer).getByRole("button", { name: "Show the Others Again" }));
    await expect(screen.getByRole("region", { name: "Invoice 2087" })).toBeVisible();
    await settled();
  },
});

/** Not enough room for two: each column is a screen, with Back. Phones work the same way. */
export const Narrow = meta.story({
  render: () => (
    <div className="mx-auto max-w-sm">
      <Example />
    </div>
  ),
  play: async () => {
    const press = within(screen.getByRole("region", { name: "All Invoices" })).getByRole("button", {
      name: /Invoice 2084/,
    });
    await userEvent.click(press);
    const record = screen.getByRole("region", { name: "Invoice 2084" });
    await expect(record).toHaveFocus();
    await expect(screen.queryByRole("region", { name: "All Invoices" })).toBeNull();
    await userEvent.click(within(record).getByRole("button", { name: "Back to All Invoices" }));
    // Back where they were, on the same row.
    await expect(press).toHaveFocus();
    await userEvent.click(press);
    await settled();
  },
});

/** Drag the line, use the arrow keys, or double-click it to put it back. */
export const Panels = meta.story({
  name: "Resizable Panels",
  render: () => (
    <ResizablePanels
      className="h-[26rem] rounded-container border border-border-subtle-01"
      label="Invoices"
      defaultSize="55%"
      start={<Rows list={invoices} onOpen={() => {}} />}
      end={
        <div className="p-4">
          <KeyValueList
            items={[
              { label: "Customer", value: "Lansdowne Traders" },
              { label: "Total", value: "$4,505" },
              { label: "Due Date", value: "December 27, 2026" },
            ]}
          />
        </div>
      }
    />
  ),
  play: async () => {
    const line = screen.getByRole("separator", { name: /Invoices/ });
    const before = Number(line.getAttribute("aria-valuenow"));
    line.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(Number(line.getAttribute("aria-valuenow"))).toBe(before + 16);
    await userEvent.dblClick(line);
    await expect(Number(line.getAttribute("aria-valuenow"))).toBe(before);
    line.blur();
  },
});

/** One above the other. The lower one folds away: drag it shut, or press Enter on the line. */
export const Vertical = meta.story({
  name: "Resizable Panels, One Above the Other",
  render: () => (
    <ResizablePanels
      className="h-[30rem] rounded-container border border-border-subtle-01"
      direction="vertical"
      sized="end"
      collapsible
      label="Reply"
      defaultSize={180}
      minEnd={120}
      start={
        <Prose className="p-4">
          <h3>Delivery Note</h3>
          <p>
            The first six chairs and both desks arrive on December 21. The rest follow on 28
            December, before the office opens again.
          </p>
        </Prose>
      }
      end={
        <div className="p-4">
          <CodeSnippet code={'{ "invoice": 2087, "status": "waiting" }'} language="json" />
        </div>
      }
    />
  ),
});
