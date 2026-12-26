import {
  DataTable,
  type DataTableColumn,
  type DataTableOptions,
  FilterBar,
  type FilterControlProps,
  type FilterField,
  FormatProvider,
  Slider,
  TableToolbar,
  useDataTable,
} from "@vera-ui/react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { type Invoice, invoices, wideInvoiceColumns } from "./data";

const meta = preview.meta({
  title: "Data Table/Filter Bar",
  component: FilterBar,
  parameters: { layout: "padded" },
});

function Example({ view }: { view?: DataTableOptions<Invoice>["initialView"] }) {
  const table = useDataTable({
    rows: invoices,
    columns: wideInvoiceColumns,
    noun: ["invoice", "invoices"],
    pageSizes: [10, 25, 50],
    initialView: { pageSize: 10, hidden: ["city", "sentAt", "note", "tags"], ...view },
  });
  return (
    <FormatProvider>
      <DataTable
        table={table}
        label="Invoices"
        toolbar={<TableToolbar searchPlaceholder="Search Invoices" filters={<FilterBar />} />}
      />
    </FormatProvider>
  );
}

/** Pick a column, then a value. Rows follow at once; there is no Apply button to hunt for. */
export const Default = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "Add Filter" }));
    await userEvent.click(await page.findByRole("option", { name: "Status" }));
    await userEvent.click(await page.findByRole("option", { name: /Overdue/ }));
    await waitFor(() => expect(canvas.queryByText("Paid")).toBeNull());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
    await expect(canvas.getByRole("button", { name: /Status\s*is\s*Overdue/ })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove Status Filter" }));
    await waitFor(() => expect(canvas.getAllByText("Paid")[0]).toBeVisible());
  },
});

/** Several filters read like a sentence. Match All or Match Any joins them. */
export const Several = meta.story({
  render: () => (
    <Example
      view={{
        filters: [
          { column: "status", operator: "any-of", value: ["sent", "overdue"] },
          { column: "amount", operator: "at-least", value: 2_500 },
          { column: "customer", operator: "contains", value: "tea" },
        ],
      }}
    />
  ),
});

/** An open amount filter. Half-filled filters never hide anything. */
export const AmountFilter = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "Add Filter" }));
    await userEvent.click(await page.findByRole("option", { name: "Amount" }));
    const box = await page.findByRole("textbox", { name: "Amount" });
    await userEvent.type(box, "3000");
    await userEvent.tab();
    await waitFor(() => {
      const amounts = [...document.querySelectorAll("tbody [data-column=amount]")].map((cell) =>
        Number(cell.textContent?.replace(/[^\d.]/g, "")),
      );
      expect(Math.min(...amounts)).toBeGreaterThanOrEqual(3_000);
    });
  },
});

/** Dates have the common questions ready: today, the last 7 days, the next 30. */
export const DateFilter = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "Add Filter" }));
    await userEvent.click(await page.findByRole("option", { name: "Due Date" }));
    await userEvent.click(await page.findByRole("button", { name: "Next 7 Days" }));
    await expect(
      await canvas.findByRole("button", { name: /Due Date\s*is in the next\s*7 days/ }),
    ).toBeVisible();
  },
});

/** "This Month" moves with the calendar, so a saved view is still right next month. */
export const MovingPeriods = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "Add Filter" }));
    await userEvent.click(await page.findByRole("option", { name: "Due Date" }));
    await userEvent.click(await page.findByRole("button", { name: "This Month" }));
    await expect(
      await canvas.findByRole("button", { name: /Due Date\s*is during\s*this month/ }),
    ).toBeVisible();
  },
});

/* Filters an app makes for itself. Kept outside the component, like columns. */
const FROM_NEW_YORK: Record<string, number> = {
  "New York": 0,
  Yonkers: 25,
  Hartford: 160,
  Baltimore: 273,
  Albany: 217,
  "Atlantic City": 162,
  Burlington: 420,
  Portland: 442,
  Buffalo: 470,
};
function DistanceControl({ value, onValueChange }: FilterControlProps) {
  return (
    <Slider
      label="Within"
      value={typeof value === "number" ? value : 400}
      onValueChange={(next) => onValueChange(Number(next))}
      min={0}
      max={400}
      step={10}
      format={{ style: "unit", unit: "kilometer" }}
    />
  );
}
const ownColumns: DataTableColumn<Invoice>[] = wideInvoiceColumns.map((column) =>
  column.id === "amount"
    ? {
        ...column,
        filter: {
          operators: ["more-than", "less-than", "between"],
          presets: [
            { label: "Over 2,500", operator: "more-than", value: 2_500 },
            { label: "Under 500", operator: "less-than", value: 500 },
          ],
        },
      }
    : column.id === "note"
      ? { ...column, filterable: false }
      : column,
);
const ownFields: FilterField<Invoice>[] = [
  {
    id: "mine",
    header: "My Invoices",
    type: "boolean",
    value: (row) => row.owner === "Nicole Parker",
  },
  {
    id: "distance",
    header: "Distance",
    filter: {
      control: DistanceControl,
      test: (row, value) => (FROM_NEW_YORK[row.city] ?? 0) <= Number(value),
      describe: (value) => ["is within", `${value} km of New York`],
    },
  },
];
function OwnExample() {
  const table = useDataTable({
    rows: invoices,
    columns: ownColumns,
    filterFields: ownFields,
    noun: ["invoice", "invoices"],
    pageSizes: [10, 25, 50],
    initialView: {
      pageSize: 10,
      hidden: ["sentAt", "note", "tags"],
      filters: [{ column: "distance", operator: "custom", value: 220 }],
    },
  });
  return (
    <FormatProvider>
      <DataTable
        table={table}
        label="Invoices"
        toolbar={
          <TableToolbar
            searchPlaceholder="Search Invoices"
            filters={<FilterBar pinned={["mine", "amount"]} />}
          />
        }
      />
    </FormatProvider>
  );
}
/**
 * Shape filters in code. Choose the questions a column asks, add ready answers, filter by things
 * that are not columns with `filterFields`, or bring your own control, such as this slider.
 */
export const FiltersOfYourOwn = meta.story({
  render: () => <OwnExample />,
  play: async ({ canvas }) => {
    const page = within(document.body);
    await expect(canvas.queryByText("Portland")).toBeNull();
    await expect(
      canvas.getByRole("button", { name: /Distance\s*is within\s*220 km of New York/ }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Filter by Amount" }));
    await userEvent.click(await page.findByRole("button", { name: "Over 2,500" }));
    await waitFor(() => {
      const amounts = [...document.querySelectorAll("tbody [data-column=amount]")].map((cell) =>
        Number(cell.textContent?.replace(/[^\d.]/g, "")),
      );
      expect(Math.min(...amounts)).toBeGreaterThan(2_500);
    });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
  },
});

/** Tags can have any, all or none of what people pick. */
export const AllOfTheseTags = meta.story({
  render: () => (
    <Example
      view={{
        hidden: ["city", "sentAt", "note"],
        filters: [
          { column: "tags", operator: "all-of", value: ["Export", "Retainer"] },
          { column: "customer", operator: "is-not", value: "Lansdowne Tea Traders" },
        ],
      }}
    />
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Tags\s*has all of\s*Export and Retainer/ }),
    ).toBeVisible();
    await expect(canvas.queryByText("Lansdowne Tea Traders")).toBeNull();
  },
});

/**
 * Filters in a bracket count as one: "Status is Overdue or Amount is more than 4,000". Press the
 * word between them to change "or" to "and".
 */
export const FilterGroups = meta.story({
  render: () => (
    <Example
      view={{
        filters: [{ column: "owner", operator: "any-of", value: ["Nicole Parker"] }],
        filterGroups: [
          {
            id: "urgent",
            match: "any",
            filters: [
              { column: "status", operator: "any-of", value: ["overdue"] },
              { column: "amount", operator: "more-than", value: 4_000 },
            ],
          },
        ],
      }}
    />
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Filter Group" });
    const before = document.querySelectorAll("tbody tr[data-row]").length;
    await userEvent.click(within(group).getByRole("button", { name: "or. Change to and" }));
    await waitFor(() =>
      expect(document.querySelectorAll("tbody tr[data-row]").length).toBeLessThan(before),
    );
    await userEvent.click(within(group).getByRole("button", { name: "and. Change to or" }));
    await waitFor(() =>
      expect(document.querySelectorAll("tbody tr[data-row]").length).toBe(before),
    );
  },
});

/** A new group starts from Add Filter. */
export const MakeAGroup = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "Add Filter" }));
    await userEvent.click(await page.findByRole("button", { name: /Group of Filters/ }));
    await expect(await canvas.findByText("New group")).toBeVisible();
    await userEvent.click(await page.findByRole("option", { name: "Status" }));
    await userEvent.click(await page.findByRole("option", { name: /Draft/ }));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
    const group = canvas.getByRole("group", { name: "Filter Group" });
    await expect(within(group).getByRole("button", { name: /Status\s*is\s*Draft/ })).toBeVisible();
  },
});
