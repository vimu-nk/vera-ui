import {
  DataTable,
  type DataTableColumn,
  EditHistory,
  TableToolbar,
  useCellEditing,
  useDataTable,
} from "@vera-ui/react";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { type Invoice, invoiceColumns, invoices } from "./data";

const meta = preview.meta({
  title: "Data Table/Editable Cells",
  parameters: { layout: "padded" },
});

const open = (row: Invoice) => row.status !== "paid";
const columns: DataTableColumn<Invoice>[] = invoiceColumns.map((column) => {
  switch (column.id) {
    case "customer":
      return { ...column, edit: { required: true, can: open } };
    case "status":
      return { ...column, edit: { required: true } };
    case "amount":
      return { ...column, edit: { required: true, min: 1, max: 1_000_000, can: open } };
    case "due":
      return { ...column, edit: { can: open } };
    default:
      return column;
  }
});
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

function Example({ saving, refuse }: { saving?: "each" | "together"; refuse?: boolean }) {
  const [rows, setRows] = useState(() => invoices.slice(0, 8));
  const editing = useCellEditing<Invoice>({
    saving,
    onSave: async (changes) => {
      await wait(300);
      if (refuse) throw new Error("This invoice was locked by Finance a minute ago.");
      setRows((now) =>
        now.map((row) => {
          const mine = changes.filter((change) => change.id === row.id);
          return Object.assign(
            { ...row },
            Object.fromEntries(mine.map((change) => [change.column, change.value])),
          );
        }),
      );
    },
  });
  const table = useDataTable({
    rows,
    columns,
    editing,
    noun: ["invoice", "invoices"],
    paging: "none",
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={
        <TableToolbar search={false}>
          <EditHistory />
        </TableToolbar>
      }
    />
  );
}

/**
 * Press a value to change it. A dotted line marks what can be typed and an arrow what can be
 * chosen; locked values, such as those of paid invoices, look plain. Enter saves, Escape puts the
 * old value back, and Undo works after saving too.
 */
export const Default = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const row = within(canvas.getByRole("row", { name: /INV-2043/ }));
    await userEvent.click(row.getByRole("button", { name: /^Edit Amount/ }));
    const box = await row.findByRole("textbox", { name: "Amount, INV-2043" });
    await userEvent.clear(box);
    await userEvent.type(box, "12,500.5{Enter}");
    await waitFor(() =>
      expect(row.getByRole("button", { name: /^Edit Amount/ })).toHaveTextContent("12,500.50"),
    );
    await waitFor(() => expect(canvas.queryByText("(saving)")).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(canvas.queryByText(/12,500\.50/)).toBeNull());
    await waitFor(() => expect(canvas.queryByText("(saving)")).toBeNull());
  },
});

/** A value that makes no sense never leaves the cell, and the message says how to fix it. */
export const Checks = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const row = within(canvas.getByRole("row", { name: /INV-2043/ }));
    await userEvent.click(row.getByRole("button", { name: /^Edit Amount/ }));
    const box = await row.findByRole("textbox", { name: "Amount, INV-2043" });
    await userEvent.clear(box);
    await userEvent.type(box, "2000000{Enter}");
    const problem = await within(document.body).findByRole("alert");
    await expect(problem).toHaveTextContent("Amount must be between");
    await waitFor(() => expect(problem).toBeVisible());
    await expect(box).toHaveValue("2000000");
    await waitFor(() => Promise.all(document.getAnimations().map((each) => each.finished)));
  },
});

/** The list under a cell is as wide as its longest option, and never narrower than the cell. */
export const ChooseFromAList = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const row = within(canvas.getByRole("row", { name: /INV-2043/ }));
    await userEvent.click(row.getByRole("button", { name: /^Edit Status/ }));
    const list = await within(document.body).findByRole("listbox", { name: "Status" });
    await waitFor(() => Promise.all(document.getAnimations().map((each) => each.finished)));
    const cell = canvas.getByRole("columnheader", { name: /Status/ }).getBoundingClientRect();
    const { width } = list.getBoundingClientRect();
    await expect(width).toBeGreaterThanOrEqual(cell.width - 4);
    await expect(width).toBeLessThan(cell.width + 24);
  },
});

/** When saving fails, what people typed stays in the cell with the reason under it. */
export const FailedSave = meta.story({
  render: () => <Example refuse />,
  play: async ({ canvas }) => {
    const row = within(canvas.getByRole("row", { name: /INV-2043/ }));
    await userEvent.click(row.getByRole("button", { name: /^Edit Customer/ }));
    const box = await row.findByRole("textbox", { name: "Customer, INV-2043" });
    await userEvent.clear(box);
    await userEvent.type(box, "Green Mountain Teas{Enter}");
    await waitFor(() => expect(row.getAllByText(/locked by Finance/)[0]).toBeInTheDocument());
    await expect(row.getByText("Green Mountain Teas")).toBeVisible();
  },
});

/** For many changes at once: nothing is saved until Save Changes, and changed cells have a corner. */
export const SaveTogether = meta.story({
  render: () => <Example saving="together" />,
  play: async ({ canvas }) => {
    const page = within(document.body);
    const row = within(canvas.getByRole("row", { name: /INV-2043/ }));
    await userEvent.click(row.getByRole("button", { name: /^Edit Status/ }));
    await userEvent.click(await page.findByRole("option", { name: "Sent" }));
    await userEvent.click(row.getByRole("button", { name: /^Edit Amount/ }));
    const box = await row.findByRole("textbox", { name: "Amount, INV-2043" });
    await userEvent.clear(box);
    await userEvent.type(box, "99000{Enter}");
    await waitFor(() => expect(page.getByRole("button", { name: /^Save/ })).toBeVisible());
    await waitFor(() => Promise.all(document.getAnimations().map((each) => each.finished)));
  },
});
