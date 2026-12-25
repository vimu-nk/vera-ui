import {
  DataGrid,
  type DataTableOptions,
  EditHistory,
  TableFooter,
  TableToolbar,
  useCellEditing,
  useDataTable,
} from "@vera-ui/react";
import { useState } from "react";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { clipboardEvent } from "../clipboard-event";
import { entryColumns, manyStaff, type PayEntry, staff } from "./data-round-two";

const meta = preview.meta({
  title: "Data Table/Data Grid",
  component: DataGrid,
  parameters: { layout: "padded" },
});

function Payroll({
  start = staff.slice(0, 9),
  maxHeight,
  ...options
}: Partial<DataTableOptions<PayEntry>> & { start?: PayEntry[]; maxHeight?: number }) {
  const [rows, setRows] = useState(start);
  const editing = useCellEditing<PayEntry>({
    saving: "together",
    onSave: (changes) => {
      const byRow = new Map<string, Partial<PayEntry>>();
      for (const { id, column, value } of changes)
        byRow.set(id, { ...byRow.get(id), [column]: value });
      setRows((now) => now.map((row) => ({ ...row, ...byRow.get(row.id) })));
    },
  });
  const table = useDataTable({
    rows,
    columns: entryColumns,
    editing,
    noun: ["person", "people"],
    paging: "none",
    initialView: { pinned: { start: ["name"], end: [] } },
    ...options,
  });
  return (
    <DataGrid
      table={table}
      label="December Payroll"
      maxHeight={maxHeight}
      toolbar={
        <TableToolbar searchPlaceholder="Search People">
          <EditHistory />
        </TableToolbar>
      }
      footer={<TableFooter />}
    />
  );
}
const cell = (row: string, column: string) =>
  document.querySelector<HTMLElement>(
    `tr[data-row="${row}"] [data-column="${column}"]`,
  ) as HTMLElement;
const still = () =>
  waitFor(() => Promise.all(document.getAnimations().map((each) => each.finished)));

/**
 * For entering a lot. Arrow keys move, typing starts to edit, Enter goes down and Tab goes to the
 * next cell that can be changed. Net Pay follows at once, and nothing is saved before Save Changes.
 */
export const Default = meta.story({
  render: () => <Payroll />,
  play: async () => {
    await userEvent.click(cell("EMP-118", "overtime"));
    await userEvent.keyboard("150{Enter}");
    await waitFor(() => expect(cell("EMP-118", "overtime")).toHaveTextContent("150.00"));
    await expect(cell("EMP-125", "overtime")).toHaveFocus();
    await userEvent.keyboard("90{Tab}");
    await waitFor(() => expect(cell("EMP-125", "allowance")).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}{ArrowLeft}");
    await expect(cell("EMP-132", "overtime")).toHaveFocus();
    await still();
  },
});

/** Shift with the arrow keys, or dragging, chooses a range. Ctrl D fills it from its first row. */
export const FillDown = meta.story({
  render: () => <Payroll />,
  play: async () => {
    await userEvent.click(cell("EMP-118", "allowance"));
    await userEvent.keyboard("{Shift>}{ArrowDown}{ArrowDown}{ArrowDown}{/Shift}");
    await expect(cell("EMP-139", "allowance")).toHaveAttribute("data-range-bottom");
    await userEvent.keyboard("{Control>}d{/Control}");
    await waitFor(() => expect(cell("EMP-139", "allowance")).toHaveTextContent("200.00"));
    await still();
  },
});

/** Pastes from Excel or Google Sheets. What cannot be read stays as it was typed, and says why. */
export const PasteFromASpreadsheet = meta.story({
  render: () => <Payroll />,
  play: async () => {
    await userEvent.click(cell("EMP-125", "basic"));
    const text = "2,150\t100\n1500.50\tsix hundred\n990\t";
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/plain", text);
    cell("EMP-125", "basic").dispatchEvent(clipboardEvent("paste", clipboardData));
    await waitFor(() => expect(cell("EMP-132", "basic")).toHaveTextContent("1,500.50"));
    await expect(cell("EMP-132", "overtime")).toHaveTextContent("six hundred");
    await expect(cell("EMP-132", "overtime")).toHaveAttribute("aria-invalid", "true");
    const copied = new DataTransfer();
    cell("EMP-125", "basic").dispatchEvent(clipboardEvent("copy", copied));
    await expect(copied.getData("text/plain").split("\n")[0]).toBe("2150\t100");
    await still();
  },
});

/** Undo takes back one step at a time: a cell, a paste, a fill. */
export const Undo = meta.story({
  render: () => <Payroll />,
  play: async ({ canvas }) => {
    const before = cell("EMP-118", "basic").textContent;
    await userEvent.click(cell("EMP-118", "basic"));
    await userEvent.keyboard("{Shift>}{ArrowDown}{ArrowRight}{/Shift}{Delete}");
    await waitFor(() => expect(cell("EMP-118", "basic")).toHaveAttribute("aria-invalid", "true"));
    await userEvent.keyboard("{Control>}z{/Control}");
    await waitFor(() => expect(cell("EMP-118", "basic").textContent).toBe(before));
    await expect(canvas.getByRole("button", { name: "Redo" })).toBeEnabled();
    await still();
  },
});

const many = manyStaff(10_000);
/** Ten thousand rows, drawn only where people look. */
export const TenThousandRows = meta.story({
  render: () => <Payroll start={many} paging="scroll" maxHeight={480} />,
  play: async () => {
    await userEvent.click(cell("EMP-1000", "basic"));
    await userEvent.keyboard("{Control>}{ArrowDown}{/Control}");
    await waitFor(() => expect(cell("EMP-10999", "basic")).toHaveFocus());
    await userEvent.keyboard("{Control>}{Home}{/Control}");
    await waitFor(() => expect(cell("EMP-1000", "name")).toHaveFocus());
  },
});

/** Right-click a range to copy, fill or clear it. */
export const RightClick = meta.story({
  render: () => <Payroll />,
  play: async () => {
    await userEvent.click(cell("EMP-118", "basic"));
    await userEvent.keyboard("{Shift>}{ArrowDown}{ArrowDown}{/Shift}");
    fireEvent.contextMenu(cell("EMP-125", "basic"), { clientX: 420, clientY: 220 });
    const menu = await within(document.body).findByRole("menu");
    await waitFor(() => expect(within(menu).getByText("Fill Down")).toBeVisible());
    await still();
  },
});
