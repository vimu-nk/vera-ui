import { DataTable, TableToolbar, useDataTable } from "@vera-ui/react";
import { useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { type Account, accountColumns, accounts } from "./data-round-two";

const meta = preview.meta({
  title: "Data Table/Nested Rows",
  parameters: { layout: "padded" },
});
const inside = (row: Account) => row.inside;
const noun = ["account", "accounts"] as const;

function Accounts({ selectable = false }: { selectable?: boolean }) {
  const table = useDataTable({
    rows: accounts,
    columns: accountColumns,
    getChildren: inside,
    unfolded: ["1000", "1100", "5000"],
    noun,
    paging: "none",
    selectable,
  });
  return (
    <DataTable
      table={table}
      label="Chart of Accounts"
      toolbar={<TableToolbar searchPlaceholder="Search Accounts" />}
    />
  );
}

/**
 * Rows that hold other rows: a chart of accounts, a parts list, departments. Sorting stays inside
 * each level, and a search keeps the rows above a match, so people see where it belongs.
 */
export const Default = meta.story({
  render: () => <Accounts />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Rows inside Receivables" }));
    await expect(await canvas.findByText("Trade Customers")).toBeInTheDocument();
    await userEvent.type(canvas.getByRole("searchbox"), "first national");
    await waitFor(() => expect(canvas.queryByText("Petty Cash")).toBeNull());
    await expect(canvas.getByText("Cash and Bank")).toBeVisible();
    await userEvent.clear(canvas.getByRole("searchbox"));
    await waitFor(() => expect(canvas.getByText("Petty Cash")).toBeInTheDocument());
    await waitFor(() => Promise.all(document.getAnimations().map((each) => each.finished)));
  },
});

/** Choosing a row takes everything inside it. A line in the checkbox means only some are chosen. */
export const ChoosingNestedRows = meta.story({
  render: () => <Accounts selectable />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select Cash and Bank" }));
    await expect(canvas.getByRole("checkbox", { name: "Select Petty Cash" })).toBeChecked();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select Petty Cash" }));
    await expect(canvas.getByRole("checkbox", { name: "Select Cash and Bank" })).toHaveAttribute(
      "aria-checked",
      "mixed",
    );
  },
});

const folded = accounts.map(({ inside: _, ...row }) => row);
const holds = (row: Account) => accounts.some((each) => each.id === row.id);
function Fetched() {
  const [rows, setRows] = useState<Account[]>(folded);
  const table = useDataTable({
    rows,
    columns: accountColumns,
    getChildren: inside,
    hasChildren: holds,
    onUnfold: (row) => {
      const found = accounts.find((each) => each.id === row.id)?.inside;
      setTimeout(
        () =>
          setRows((now) =>
            now.map((each) => (each.id === row.id ? { ...each, inside: found } : each)),
          ),
        600,
      );
    },
    noun,
    paging: "none",
  });
  return <DataTable table={table} label="Chart of Accounts" />;
}
/** Big trees fetch the rows inside only when someone opens them. */
export const FetchedWhenOpened = meta.story({
  render: () => <Fetched />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Rows inside Income" }));
    await expect(canvas.getByText("Loading the rows inside")).toBeInTheDocument();
    await waitFor(() => expect(canvas.getByText("Freight")).toBeInTheDocument(), { timeout: 3000 });
    await waitFor(() => Promise.all(document.getAnimations().map((each) => each.finished)));
  },
});
