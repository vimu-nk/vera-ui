import { DataTable, useDataTable } from "@vera-ui/react";
import { expect, fireEvent, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { invoiceColumns, invoices } from "./data";

const meta = preview.meta({
  title: "Data Table/Column Menu",
  parameters: { layout: "padded" },
});

function Example() {
  const table = useDataTable({
    rows: invoices.slice(0, 8),
    columns: invoiceColumns,
    noun: ["invoice", "invoices"],
    paging: "none",
  });
  return <DataTable table={table} label="Invoices" />;
}
const headers = () =>
  [...document.querySelectorAll("thead th[data-column]")].map((th) =>
    th.getAttribute("data-column"),
  );

/** The arrow in a header holds everything that can be done with that column. */
export const Default = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Amount Column Options" }));
    const menu = await within(document.body).findByRole("menu");
    await waitFor(() => expect(menu).toBeVisible());
    await userEvent.click(within(menu).getByRole("menuitem", { name: "Largest First" }));
    await expect(canvas.getByRole("columnheader", { name: /Amount/ })).toHaveAttribute(
      "aria-sort",
      "descending",
    );
    await waitFor(() => expect(within(document.body).queryByRole("menu")).toBeNull());
  },
});

/** Moving, pinning and hiding all work without dragging. */
export const MoveAndPin = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const page = within(document.body);
    const choose = async (column: string, item: string) => {
      await userEvent.click(canvas.getByRole("button", { name: `${column} Column Options` }));
      await userEvent.click(await page.findByRole("menuitem", { name: item }));
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(page.queryByRole("menu")).toBeNull());
    };
    await choose("Due Date", "Move Left");
    await expect(headers()).toEqual(["id", "customer", "status", "due", "amount", "owner"]);
    await choose("Owner", "Pin to Start");
    await expect(headers()[0]).toBe("owner");
    await choose("Status", "Hide Column");
    await expect(headers()).not.toContain("status");
  },
});

/** Drag a header to move its column. The line shows where it will land. */
export const DragToMove = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const from = canvas.getByRole("button", { name: "Amount" });
    const start = from.getBoundingClientRect();
    const target = canvas.getByRole("columnheader", { name: /Customer/ }).getBoundingClientRect();
    const y = start.top + 8;
    fireEvent.pointerDown(from, { clientX: start.left + 8, clientY: y, button: 0, pointerId: 1 });
    fireEvent.pointerMove(window, { clientX: start.left - 40, clientY: y, pointerId: 1 });
    fireEvent.pointerMove(window, { clientX: target.left + 10, clientY: y, pointerId: 1 });
    fireEvent.pointerUp(window, { clientX: target.left + 10, clientY: y, pointerId: 1 });
    await waitFor(() =>
      expect(headers()).toEqual(["id", "amount", "customer", "status", "due", "owner"]),
    );
  },
});

/** Double-press a column's edge, or choose Fit to Content, and it fits its longest value. */
export const FitToContent = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const header = canvas.getByRole("columnheader", { name: /Customer/ });
    const before = header.getBoundingClientRect().width;
    // It already fits, so make it wider first.
    await userEvent.click(within(header).getByRole("button", { name: "Customer Column Options" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Width" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Wider" }));
    await waitFor(() => expect(header.getBoundingClientRect().width).toBeGreaterThan(before));
    await userEvent.keyboard("{Escape}{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    const edge = header.querySelector("[aria-hidden].cursor-col-resize");
    if (edge) await userEvent.dblClick(edge);
    await waitFor(() => expect(header.getBoundingClientRect().width).toBeCloseTo(before, 0));
    for (const cell of document.querySelectorAll("td[data-column=customer] .truncate"))
      await expect(cell.scrollWidth).toBeLessThanOrEqual(cell.clientWidth);
  },
});
