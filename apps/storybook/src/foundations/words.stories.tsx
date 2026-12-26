import { PhoneNumber } from "@vera-ui/phone";
import {
  DataTable,
  type DataTableColumn,
  FilterBar,
  FormatProvider,
  Pagination,
  TableToolbar,
  useDataTable,
} from "@vera-ui/react";
import type { WordSettings } from "@vera-ui/react/words";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Foundations/Words",
  parameters: { layout: "padded" },
});

// Kept outside the component, so every part sees the same words each time.
const german: WordSettings = {
  cells: { yes: "Ja", no: "Nein", sortText: ["A bis Z", "Z bis A"] },
  dataTable: {
    noun: ["Rechnung", "Rechnungen"],
    search: "Suchen",
    found: (rows) => `${rows} gefunden.`,
    noneMatch: (rows) => `Keine passenden ${rows}`,
    sortedBy: (column, way) => `Sortiert nach ${column}, ${way}.`,
  },
  columnMenu: {
    label: (column) => `Optionen für ${column}`,
    moveLeft: "Nach links",
    thenBy: (column) => `Dann nach ${column}`,
  },
  filters: {
    add: "Filter hinzufügen",
    is: "ist",
    or: "oder",
    remove: (column) => `Filter ${column} entfernen`,
  },
  tableFooter: { pagesOf: (rows) => `Seiten der ${rows}` },
  pagination: {
    range: (rows, noun, total) => (total ? `${total} ${noun}, davon ${rows}` : `${rows} ${noun}`),
    page: (page, pages) => (pages ? `Seite ${page} von ${pages}` : `Seite ${page}`),
    next: "Weiter",
    nextPage: "Nächste Seite",
  },
};

interface Bill {
  id: string;
  customer: string;
  status: string;
  paid: boolean;
}
const customers = ["Northwind Foods", "Lakeside Clinic", "Harbor Books", "Summit Supply"];
const bills: Bill[] = Array.from({ length: 24 }, (_, at) => ({
  id: `R-${1001 + at}`,
  customer: customers[at % 4] as string,
  status: ["open", "late", "done"][at % 3] as string,
  paid: at % 3 === 2,
}));
const columns: DataTableColumn<Bill>[] = [
  { id: "id", header: "Nummer" },
  { id: "customer", header: "Kunde" },
  {
    id: "status",
    header: "Status",
    type: "status",
    options: [
      { value: "open", label: "Offen", tone: "info" },
      { value: "late", label: "Überfällig", tone: "danger" },
      { value: "done", label: "Erledigt", tone: "success" },
    ],
  },
  { id: "paid", header: "Bezahlt", type: "boolean" },
];

function Bills() {
  const table = useDataTable({
    rows: bills,
    columns,
    pageSizes: [10, 25],
    initialView: {
      pageSize: 10,
      filters: [{ column: "status", operator: "any-of", value: ["open", "done"] }],
    },
  });
  return (
    <DataTable
      table={table}
      label="Rechnungen"
      toolbar={<TableToolbar filters={<FilterBar />} />}
    />
  );
}

const announced = (words: string) =>
  waitFor(() =>
    expect(document.querySelector("[data-vera-announcer=polite]")).toHaveTextContent(words),
  );

/** One `words` setting reaches every part inside, also what screen readers hear. */
export const AnotherLanguage = meta.story({
  render: () => (
    <FormatProvider locale="de-DE" words={german}>
      <Bills />
    </FormatProvider>
  ),
  play: async ({ canvas }) => {
    // A filter is a sentence made of the app's words, and so is the count of rows.
    await expect(
      canvas.getByRole("button", { name: /Status\s*ist\s*Offen oder Erledigt/ }),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Filter Status entfernen" })).toBeVisible();
    await expect(canvas.getByText("Filter hinzufügen")).toBeVisible();
    await expect(canvas.getByText(/16 Rechnungen, davon/)).toBeVisible();
    await expect(canvas.getByRole("navigation", { name: "Seiten der Rechnungen" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Nächste Seite" }));
    await announced("Seite 2 von 2.");

    // Sorting, and the menu of a column.
    await userEvent.click(canvas.getByRole("button", { name: "Kunde" }));
    await announced("Sortiert nach Kunde, A bis Z.");
    await userEvent.click(canvas.getByRole("button", { name: "Optionen für Status" }));
    const page = within(document.body);
    await waitFor(() =>
      expect(page.getByRole("menuitem", { name: "Dann nach Status" })).toBeVisible(),
    );
    await expect(page.getByRole("menuitem", { name: "Nach links" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull());

    // People find a yes by the word that they see.
    const search = canvas.getByRole("searchbox", { name: "Suchen" });
    await userEvent.type(search, "Ja");
    await announced("8 Rechnungen gefunden.");
    await expect(canvas.queryByText("Nein")).toBeNull();
    await userEvent.clear(search);
    await userEvent.type(search, "Xyz");
    await expect(await canvas.findByText("Keine passenden Rechnungen")).toBeVisible();
    await userEvent.clear(search);
  },
});

const company: WordSettings = {
  pagination: { label: "Company Pages", nextPage: "Go On", previousPage: "Go Back" },
};
const team: WordSettings = { pagination: { nextPage: "Next Batch", previousPage: undefined } };

/**
 * A provider inside another changes only the words it names. A setting on the part itself wins
 * over both.
 */
export const InsideAnother = meta.story({
  render: () => (
    <FormatProvider words={company}>
      <div className="flex flex-col gap-6">
        <FormatProvider words={team}>
          <Pagination page={2} pageSize={10} total={50} onPageChange={() => {}} />
          <Pagination
            aria-label="Pages of Orders"
            noun="orders"
            page={2}
            pageSize={10}
            total={50}
            onPageChange={() => {}}
          />
        </FormatProvider>
      </div>
    </FormatProvider>
  ),
  play: async () => {
    const own = within(screen.getByRole("navigation", { name: "Company Pages" }));
    await expect(own.getByRole("button", { name: "Next Batch" })).toBeVisible();
    await expect(own.getByRole("button", { name: "Go Back" })).toBeVisible();
    await expect(own.getByRole("button", { name: "Page 3" })).toBeVisible();
    await expect(screen.getByRole("navigation", { name: "Pages of Orders" })).toBeVisible();
  },
});

const phone: WordSettings = {
  phone: { call: (number) => `${number} anrufen`, copy: () => "Nummer kopieren" },
};

/** Add-on packages put their words in the same place. */
export const AddOns = meta.story({
  render: () => (
    <FormatProvider locale="en-US" words={phone}>
      <PhoneNumber value="+12125550123" />
    </FormatProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "(212) 555-0123 anrufen" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Nummer kopieren" })).toBeVisible();
  },
});

// A name that doesn't exist, or a value that a word doesn't get, is an error while typing.
const _mistakes: WordSettings[] = [
  // @ts-expect-error: there is no such part
  { pager: { next: "Weiter" } },
  // @ts-expect-error: there is no such word
  { pagination: { nextOne: "Weiter" } },
  // @ts-expect-error: the first value is text, not a number
  { pagination: { none: (count: number) => `${count}` } },
];
