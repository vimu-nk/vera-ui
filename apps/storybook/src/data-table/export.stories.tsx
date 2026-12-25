import { DataTable, ExportMenu, TableToolbar, toCsv, useDataTable } from "@vera-ui/react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { type PayLine, payroll, payrollColumns } from "./data";

const meta = preview.meta({
  title: "Data Table/Export",
  component: ExportMenu,
  parameters: { layout: "padded" },
});

function Example() {
  const table = useDataTable<PayLine>({
    rows: payroll,
    columns: payrollColumns,
    noun: ["employee", "employees"],
    paging: "none",
    selectable: true,
  });
  return (
    <DataTable
      table={table}
      label="December Payroll"
      toolbar={
        <TableToolbar searchPlaceholder="Search Employees">
          <ExportMenu fileName="payroll" variant="secondary" />
        </TableToolbar>
      }
    />
  );
}
/** It says how many rows each choice takes, and which columns stay out of the file. */
export const Default = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Export" }));
    const menu = await within(document.body).findByRole("menu");
    await waitFor(() => expect(within(menu).getByText(/Bank Account is left/)).toBeVisible());
    await expect(within(menu).getByRole("menuitem", { name: "This View (7)" })).toBeVisible();
  },
});

/** Text that a spreadsheet could run is made harmless; amounts and phone numbers stay as they are. */
export const SafeForSpreadsheets = meta.story({
  render: () => {
    const text = toCsv(
      [
        { id: "name", header: "Name" },
        { id: "phone", header: "Phone" },
        { id: "change", header: "Change", type: "money", currency: "USD" },
      ],
      [
        { name: '=HYPERLINK("http://bad.example")', phone: "+1 212 555 0120", change: -1200.5 },
        { name: "Parker, Nicole", phone: "", change: null },
      ],
    );
    return (
      <pre data-testid="csv" className="type-code-01 whitespace-pre-wrap text-text-primary">
        {text}
      </pre>
    );
  },
  play: async ({ canvas }) => {
    const lines = canvas.getByTestId("csv").textContent?.split("\r\n") ?? [];
    await expect(lines[0]).toContain("Change (USD)");
    await expect(lines[1]).toBe(`"'=HYPERLINK(""http://bad.example"")",+1 212 555 0120,-1200.5`);
    await expect(lines[2]).toBe('"Parker, Nicole",,');
  },
});
