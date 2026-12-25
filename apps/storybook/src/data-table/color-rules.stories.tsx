import {
  ColorRules,
  DataTable,
  type DataTableColumn,
  HighlightKey,
  type HighlightRule,
  type RuleColor,
  TableFooter,
  TableToolbar,
  type TableView,
  useDataTable,
} from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { type Invoice, invoiceColumns, invoices } from "./data";
import {
  type Branch,
  branchColumns,
  branches,
  type Part,
  type PayEntry,
  partColumns,
  parts,
  staff,
  staffColumns,
} from "./data-round-two";

const meta = preview.meta({
  title: "Data Table/Color Rules",
  component: HighlightKey,
  parameters: { layout: "padded" },
});

/** A table that only shows its rules. */
function Colored<Row extends { id: string }>({
  label,
  rows,
  columns,
  rules,
  noun,
}: {
  label: string;
  rows: readonly Row[];
  columns: readonly DataTableColumn<Row>[];
  rules: readonly HighlightRule<Row>[];
  noun: readonly [string, string];
}) {
  const table = useDataTable({ rows, columns, highlights: rules, noun, paging: "none" });
  return (
    <DataTable
      table={table}
      label={label}
      footer={
        <TableFooter>
          <HighlightKey />
        </TableFooter>
      }
    />
  );
}

const rules: HighlightRule<Part>[] = [
  { label: "Out of Stock", tone: "danger", when: (row) => row.stock === 0 },
  {
    label: "Reorder Soon",
    tone: "warning",
    column: "stock",
    when: (row) => row.stock > 0 && row.stock < row.reorder,
  },
  {
    label: "Expired",
    tone: "danger",
    column: "expires",
    when: { column: "expires", operator: "before", value: "2026-12-22" },
  },
];
/**
 * Colors a row or one cell when something is true, from a test of your own or a filter. Every
 * rule has a name and an icon, so nobody has to tell colors apart, and the footer explains them.
 */
export const Default = meta.story({
  render: () => (
    <Colored
      label="Workshop Stock"
      rows={parts}
      columns={partColumns}
      rules={rules}
      noun={["part", "parts"]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("cell", { name: /Reorder Soon/ })).toHaveLength(2);
    await expect(canvas.getByRole("list", { name: "What the Colors Mean" }).children).toHaveLength(
      3,
    );
  },
});

const some = invoices.slice(0, 14);
const conditions: HighlightRule<Invoice>[] = [
  {
    label: "Large and Late",
    tone: "danger",
    when: {
      match: "all",
      filters: [
        { column: "status", operator: "any-of", value: ["overdue"] },
        { column: "amount", operator: "at-least", value: 400_000 },
      ],
    },
  },
  {
    label: "Due in 7 Days",
    tone: "warning",
    column: "due",
    when: { column: "due", operator: "next-days", value: 7 },
  },
  {
    label: "Nobody Owns It",
    tone: "purple",
    column: "owner",
    when: { column: "owner", operator: "empty", value: null },
  },
  {
    label: "A Albany Customer",
    tone: "teal",
    column: "customer",
    look: "text",
    when: { column: "customer", operator: "starts-with", value: "Albany" },
  },
];
/**
 * Every question a filter can ask can be a rule: numbers, dates, text, choices and empty values.
 * Join several with `match: "all"` or `"any"`. `look: "text"` colors the value itself.
 */
export const Conditions = meta.story({
  render: () => (
    <Colored
      label="Invoices"
      rows={some}
      columns={invoiceColumns}
      rules={conditions}
      noun={["invoice", "invoices"]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Large and Late", { selector: "li" })).toBeVisible();
    await expect(canvas.getAllByRole("cell", { name: /Nobody Owns It/ }).length).toBeGreaterThan(1);
  },
});

const standings: HighlightRule<Invoice>[] = [
  {
    label: "Highest 3",
    tone: "success",
    column: "amount",
    when: { column: "amount", stands: "highest", count: 3 },
  },
  {
    label: "Lowest 20%",
    tone: "orange",
    column: "amount",
    when: { column: "amount", stands: "lowest", count: 20, percent: true },
  },
  {
    label: "Same Customer Again",
    tone: "blue",
    column: "customer",
    when: { column: "customer", stands: "repeated" },
  },
];
/**
 * How a value stands among the rest: the highest, the lowest, above or below average, repeated,
 * or there only once. It counts every row, so colors stay put while people search.
 */
export const HighestLowestAndRepeated = meta.story({
  render: () => (
    <Colored
      label="Invoices"
      rows={some}
      columns={invoiceColumns}
      rules={standings}
      noun={["invoice", "invoices"]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("cell", { name: /Highest 3/ })).toHaveLength(3);
    await expect(canvas.getAllByRole("cell", { name: /Lowest 20%/ })).toHaveLength(3);
  },
});

const shades: HighlightRule<PayEntry>[] = [
  { label: "Basic, Low to High", show: "shade", column: "basic", tone: "blue" },
  {
    label: "Overtime, Low to High",
    show: "shade",
    column: "overtime",
    lowTone: "teal",
    tone: "orange",
  },
];
/** Shades each cell by its number or date, with one color or two. */
export const Shading = meta.story({
  render: () => (
    <Colored
      label="December Payroll"
      rows={staff}
      columns={staffColumns}
      rules={shades}
      noun={["person", "people"]}
    />
  ),
});

const marks: HighlightRule<Branch>[] = [
  { label: "Sales", show: "bars", column: "sales", tone: "blue" },
  { label: "Change", show: "arrows", column: "change", high: 0.03, low: -0.01 },
  { label: "Profit or Loss", show: "bars", column: "profit", tone: "green" },
  { label: "Late Orders", show: "arrows", column: "late", high: 0.1, low: 0.05, better: "lower" },
];
/**
 * A bar under each number shows its size, and numbers under zero run the other way. Arrows say
 * up, level or down, and `better` says which way is good news.
 */
export const BarsAndArrows = meta.story({
  render: () => (
    <Colored
      label="Branches"
      rows={branches}
      columns={branchColumns}
      rules={marks}
      noun={["branch", "branches"]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("cell", { name: /\(up\)/ }).length).toBeGreaterThan(3);
  },
});

const byRegion: HighlightRule<Branch>[] = [
  { label: "Region", show: "values", column: "region", row: true },
];
/** Gives every value a steady color of its own, for the row or only its cell. */
export const AColorForEachValue = meta.story({
  render: () => (
    <Colored
      label="Branches"
      rows={branches}
      columns={branchColumns}
      rules={byRegion}
      noun={["branch", "branches"]}
    />
  ),
});

interface Swatch {
  id: RuleColor;
  name: string;
  use: string;
}
const swatches: Swatch[] = [
  { id: "danger", name: "Danger", use: "Something is wrong" },
  { id: "warning", name: "Warning", use: "Needs a look soon" },
  { id: "success", name: "Success", use: "Done, or going well" },
  { id: "info", name: "Info", use: "Good to know" },
  { id: "discovery", name: "Discovery", use: "New" },
  { id: "neutral", name: "Neutral", use: "A quiet note" },
  { id: "red", name: "Red", use: "Flag" },
  { id: "orange", name: "Orange", use: "Flame" },
  { id: "yellow", name: "Yellow", use: "Sun" },
  { id: "lime", name: "Lime", use: "Star" },
  { id: "green", name: "Green", use: "Leaf" },
  { id: "teal", name: "Teal", use: "Hexagon" },
  { id: "blue", name: "Blue", use: "Drop" },
  { id: "purple", name: "Purple", use: "Diamond" },
  { id: "magenta", name: "Magenta", use: "Heart" },
  { id: "gray", name: "Gray", use: "Circle" },
];
const everyColor: HighlightRule<Swatch>[] = swatches.flatMap(({ id, name }) => [
  { label: name, tone: id, column: "name", when: (row: Swatch) => row.id === id },
  {
    label: name,
    tone: id,
    column: "use",
    look: "text" as const,
    when: (row: Swatch) => row.id === id,
  },
]);
const swatchColumns: DataTableColumn<Swatch>[] = [
  { id: "id", header: "Color" },
  { id: "name", header: "Behind the Value" },
  { id: "use", header: "Meaning or Shape" },
];
/**
 * Six colors have a meaning. The other ten mean nothing by themselves, so each has a shape of
 * its own and nobody has to tell the colors apart.
 */
export const EveryColor = meta.story({
  render: () => {
    const table = useDataTable({
      rows: swatches,
      columns: swatchColumns,
      highlights: everyColor,
      paging: "none",
    });
    return <DataTable table={table} label="Colors for Rules" footer={false} />;
  },
});

const startWith: Partial<TableView> = {
  rules: [
    { id: "top", tone: "green", column: "amount", when: { column: "amount", stands: "highest" } },
  ],
};
function Own() {
  const [view, setView] = useState<TableView | null>(null);
  const table = useDataTable({
    rows: invoices,
    columns: invoiceColumns,
    noun: ["invoice", "invoices"],
    initialView: startWith,
    onViewChange: setView,
  });
  return (
    <div data-rules={view?.rules.length}>
      <DataTable
        table={table}
        label="Invoices"
        toolbar={
          <TableToolbar searchPlaceholder="Search Invoices">
            <ColorRules />
          </TableToolbar>
        }
        footer={
          <TableFooter>
            <HighlightKey />
          </TableFooter>
        }
      />
    </div>
  );
}
/**
 * Add a ColorRules button and people make their own: pick a column, a rule and a color, and
 * the table follows at once. Rules are part of the view, so Saved Views and links keep them.
 */
export const RulesPeopleMake = meta.story({
  render: () => <Own />,
  play: async ({ canvas, step }) => {
    const user = userEvent.setup();
    await step("Add a rule for large amounts", async () => {
      await user.click(canvas.getByRole("button", { name: /Color Rules/ }));
      const panel = within(await screen.findByRole("dialog", { name: "Color Rules" }));
      await user.click(panel.getByRole("button", { name: "Add Rule" }));
      const editor = within(await screen.findByRole("dialog", { name: "Color Rule" }));
      await user.type(editor.getByRole("textbox", { name: "Amount" }), "450000");
      await user.tab();
      await user.click(editor.getByRole("radio", { name: "Magenta" }));
      await user.click(editor.getByRole("radio", { name: "Whole Row" }));
      await user.type(editor.getByRole("textbox", { name: /Name/ }), "Very Large");
      await waitFor(() =>
        expect(canvas.getByRole("list", { name: "What the Colors Mean" })).toHaveTextContent(
          "Very Large",
        ),
      );
      await user.click(editor.getByRole("button", { name: "Done" }));
    });
    await step("Switch the first one off", async () => {
      const panel = within(await screen.findByRole("dialog", { name: "Color Rules" }));
      await user.click(panel.getByRole("switch", { name: "Use Highest 10 by Amount" }));
      await waitFor(() =>
        expect(canvas.getByRole("list", { name: "What the Colors Mean" }).children).toHaveLength(1),
      );
      await user.keyboard("{Escape}");
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      await expect(canvas.getByRole("button", { name: /Color Rules/ })).toHaveFocus();
    });
  },
});
