import { PhoneNumber } from "@vera-ui/phone";
import {
  Button,
  ChartFrame,
  DataTable,
  type DataTableColumn,
  DatePicker,
  DateRangePicker,
  Dialog,
  DialogContent,
  DialogTrigger,
  defaultDatePresets,
  EventCalendar,
  Field,
  FilterBar,
  FormatProvider,
  LineChart,
  Link,
  NumberInput,
  Pagination,
  PasswordInput,
  passwordRules,
  RepeatingRows,
  RepeatPicker,
  Select,
  Slider,
  Sparkline,
  Steps,
  TableToolbar,
  TextArea,
  TextInput,
  useDataTable,
} from "@vera-ui/react";
import type { WordSettings } from "@vera-ui/react/words";
import { BerthPlan } from "@vera-ui/shipping";
import { useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { at, TODAY, ZONE } from "../planning/data";
import { TODAY as PORT_TODAY, ZONE as PORT_ZONE, quay, vessels } from "../shipping/data-port";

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

const germanForm: WordSettings = {
  field: { optional: "(freiwillig)", required: (label) => `${label} fehlt.` },
  select: { placeholder: "Auswählen" },
  datePicker: {
    choose: "Datum wählen",
    today: "Heute",
    placeholder: () => "TT.MM.JJJJ",
    invalid: (example) => `Bitte ein Datum wie ${example} eingeben.`,
  },
  calendar: {
    nextMonth: "Nächster Monat",
    chooseMonth: (month) => `Monat wählen: ${month}`,
    day: (date, today, selected) =>
      `${date}${today ? ", heute" : ""}${selected ? ", ausgewählt" : ""}`,
  },
  dateRangePicker: { placeholder: "Zeitraum wählen", last7Days: "Letzte 7 Tage" },
  passwordInput: {
    show: "Passwort zeigen",
    requirements: "Regeln für das Passwort",
    minLength: (characters) => `Mindestens ${characters} Zeichen`,
    number: "Mindestens eine Zahl",
  },
  repeat: {
    weeks: (every) => (every === 1 ? "Jede Woche" : `Alle ${every} Wochen`),
    months: (every) => (every === 1 ? "Jeden Monat" : `Alle ${every} Monate`),
    on: (days) => `am ${days}`,
    onDate: (date) => `am ${date}.`,
  },
  repeatPicker: { label: "Wiederholung", never: "Einmalig", on: "Am" },
  repeatingRows: {
    item: "Zeile",
    add: (item) => `${item} hinzufügen`,
    removeLine: (name) => `${name} entfernen`,
    wasAdded: (name) => `${name} hinzugefügt.`,
  },
  moveHandle: { move: (name) => `${name} verschieben` },
  closeButton: { close: "Schließen" },
  steps: { place: (step, of) => `Schritt ${step} von ${of}`, optional: "Freiwillig" },
};

function GermanForm() {
  const [lines, setLines] = useState([{ id: "a", text: "Papier" }]);
  return (
    <div className="flex max-w-xl flex-col gap-6">
      <Steps
        aria-label="Bestellung"
        current="order"
        steps={[
          { id: "order", label: "Angaben" },
          { id: "note", label: "Notiz", optional: true },
        ]}
      />
      <Field label="Kostenstelle" required>
        <TextInput />
      </Field>
      <Field label="Abteilung" optional>
        <Select items={[{ value: "sales", label: "Vertrieb" }]} />
      </Field>
      <Field label="Fällig am">
        <DatePicker />
      </Field>
      <DateRangePicker
        aria-label="Zeitraum"
        presets={defaultDatePresets.filter(({ label }) => label === "Last 7 Days")}
      />
      <Field label="Neues Passwort">
        <PasswordInput
          autoComplete="new-password"
          requirements={[
            passwordRules.minLength(12),
            passwordRules.number(),
            passwordRules.symbol("Ein Sonderzeichen"),
          ]}
        />
      </Field>
      <RepeatPicker start="2026-12-23" defaultValue={{ every: 2, unit: "month", by: "date" }} />
      <RepeatingRows
        label="Positionen"
        rows={lines}
        onRowsChange={setLines}
        rowId={(row) => row.id}
        createRow={() => ({ id: `new-${lines.length}`, text: "" })}
        columns={[
          {
            id: "text",
            header: "Artikel",
            control: ({ row, set }) => (
              <TextInput value={row.text} onChange={(event) => set({ text: event.target.value })} />
            ),
          },
        ]}
      />
      <Dialog>
        <DialogTrigger render={<Button />}>Vorschau</DialogTrigger>
        <DialogContent title="Bestellung">Alles bereit.</DialogContent>
      </Dialog>
    </div>
  );
}

/** Forms and dialogs: labels, messages under a field, and the ready-made choices. */
export const FormInAnotherLanguage = meta.story({
  render: () => (
    <FormatProvider locale="de-DE" words={germanForm}>
      <GermanForm />
    </FormatProvider>
  ),
  play: async ({ canvas }) => {
    const page = within(document.body);
    await expect(canvas.getByText("(freiwillig)")).toBeVisible();
    await expect(canvas.getByText("Auswählen")).toBeVisible();

    // What is wrong with a field.
    const required = canvas.getByLabelText(/Kostenstelle/);
    await userEvent.type(required, "4");
    await userEvent.clear(required);
    await userEvent.tab();
    await waitFor(() => expect(canvas.getByText("Kostenstelle fehlt.")).toBeVisible());
    const due = canvas.getByPlaceholderText("TT.MM.JJJJ");
    await userEvent.type(due, "morgen");
    await userEvent.tab();
    await waitFor(() => expect(canvas.getByText(/^Bitte ein Datum wie/)).toBeVisible());
    await userEvent.clear(due);

    // The calendar.
    await userEvent.click(canvas.getByRole("button", { name: "Datum wählen" }));
    await waitFor(() => expect(page.getByRole("button", { name: "Heute" })).toBeVisible());
    await expect(page.getByRole("button", { name: "Nächster Monat" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Monat wählen: / })).toBeVisible();
    await expect(page.getByRole("button", { name: /, heute/ })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());

    // Ready-made choices follow, also when an app picks a few of them.
    await userEvent.click(canvas.getByRole("button", { name: /Zeitraum wählen/ }));
    await waitFor(() => expect(page.getByRole("button", { name: "Letzte 7 Tage" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
    const rules = within(canvas.getByRole("list", { name: "Regeln für das Passwort" }));
    await expect(rules.getByText("Mindestens 12 Zeichen")).toBeVisible();
    await expect(rules.getByText("Mindestens eine Zahl")).toBeVisible();
    await expect(rules.getByText("Ein Sonderzeichen")).toBeVisible();

    // The sentence of something that repeats.
    await expect(canvas.getByText("Alle 2 Monate am 23.")).toBeVisible();
    await expect(canvas.getByRole("combobox", { name: "Am" })).toHaveTextContent("Am 23.");

    // Lines, and what screen readers hear.
    await userEvent.click(canvas.getByRole("button", { name: "Zeile hinzufügen" }));
    await announced("Zeile 2 hinzugefügt.");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Zeile 2 verschieben" })).toBeVisible(),
    );
    await expect(canvas.getByRole("button", { name: "Zeile 2 entfernen" })).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Vorschau" }));
    await waitFor(() => expect(page.getByRole("button", { name: "Schließen" })).toBeVisible());
    await userEvent.click(page.getByRole("button", { name: "Schließen" }));
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
  },
});

const bigParts: WordSettings = {
  chart: {
    month: "Monat",
    up: (size) => `${size} mehr`,
    since: (change, start) => `${change} seit ${start}`,
    comparedWith: (change, before) => `${change} als im ${before}`,
    nowHighest: (start, value) => `${start}, und jetzt am höchsten: ${value}.`,
  },
  chartFrame: { showTable: "Als Tabelle zeigen", fullScreen: "Ganzer Bildschirm" },
  clock: { to: (first, last) => `${first} bis ${last}` },
  schedule: {
    today: "Heute",
    view: "Ansicht",
    month: "Monat",
    week: "Woche",
    day: "Tag",
    agenda: "Liste",
    previousWeek: "Vorige Woche",
    nextWeek: "Nächste Woche",
    moveTo: "Verschieben…",
    moveNamed: (title) => `${title} verschieben`,
    starts: "Beginn",
    ends: "Ende",
    takes: (time) => `Dauert ${time}`,
    move: "Verschieben",
    cancel: "Abbrechen",
  },
  eventCalendar: { today: (day) => `Heute, ${day}` },
};

/** Charts and schedules: the sentence over a chart, the toolbar, and the form that moves things. */
export const ChartsAndSchedules = meta.story({
  render: () => (
    <FormatProvider locale="de-DE" timeZone={ZONE} words={bigParts}>
      <div className="flex flex-col gap-6">
        <ChartFrame title="Umsatz">
          <LineChart
            data={[
              { month: "2026-10", sales: 200 },
              { month: "2026-11", sales: 250 },
              { month: "2026-12", sales: 300 },
            ]}
            x="month"
            series={[{ key: "sales", name: "Umsatz" }]}
          />
        </ChartFrame>
        <EventCalendar
          label="Termine"
          view="agenda"
          items={[{ id: "a", title: "Prüfung", start: at(TODAY, 9), end: at(TODAY, 10.5) }]}
          onChange={() => {}}
        />
      </div>
    </FormatProvider>
  ),
  play: async ({ canvas, viewMode }) => {
    if (viewMode === "docs") return;
    await expect(
      canvas.getByText(/^50\s%\smehr seit Oktober, und jetzt am höchsten: 300\.$/),
    ).toBeVisible();
    const table = canvas.getByRole("button", { name: "Als Tabelle zeigen" });
    await userEvent.click(table);
    await expect(canvas.getByRole("columnheader", { name: "Monat" })).toBeVisible();
    await userEvent.click(table);

    await expect(canvas.getByRole("button", { name: "Heute" })).toBeInTheDocument();
    await expect(canvas.getByText(/^Heute, /)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Prüfung/ }));
    const move = await screen.findByRole("button", { name: "Verschieben…" });
    await waitFor(() => expect(move).toBeVisible());
    await userEvent.click(move);
    await waitFor(() => expect(screen.getByText("Beginn")).toBeVisible());
    await expect(screen.getByText(/^Dauert 1 h 30 min/)).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Abbrechen" }));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});

const germanSmall: WordSettings = {
  link: { newTab: "(öffnet in einem neuen Tab)" },
  numberInput: { kind: "Zahlenfeld" },
  slider: { start: (value) => `ab ${value}`, end: (value) => `bis ${value}` },
  sparkline: {
    summary: (label, latest, lowest, highest) =>
      `${label}: zuletzt ${latest}, zwischen ${lowest} und ${highest}`,
  },
  textArea: { left: (_characters, written) => `Noch ${written} Zeichen` },
};

/** Also the words that only screen readers hear, such as what kind of box a number goes in. */
export const ReadOut = meta.story({
  render: () => (
    <FormatProvider locale="de-DE" words={germanSmall}>
      <div className="flex max-w-sm flex-col gap-6">
        <Link href="https://example.com" external>
          Zur Anleitung
        </Link>
        <NumberInput aria-label="Menge" defaultValue={4} />
        <Slider label="Gewicht" defaultValue={[20, 60]} />
        <Sparkline label="Bestellungen" values={[3, 8, 5]} />
        <TextArea aria-label="Notiz" defaultValue="Danke" maxCount={40} />
      </div>
    </FormatProvider>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("link", { name: "Zur Anleitung (öffnet in einem neuen Tab)" }),
    ).toBeVisible();
    await expect(canvas.getByLabelText("Menge")).toHaveAttribute(
      "aria-roledescription",
      "Zahlenfeld",
    );
    const handles = [...canvasElement.querySelectorAll("input[type=range]")];
    await expect(handles.map((each) => each.getAttribute("aria-valuetext"))).toEqual([
      "ab 20",
      "bis 60",
    ]);
    await expect(
      canvas.getByRole("img", { name: "Bestellungen: zuletzt 5, zwischen 3 und 8" }),
    ).toBeVisible();
    await expect(canvas.getByText("Noch 35 Zeichen")).toBeVisible();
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
    await expect(canvas.getByRole("button", { name: "Nummer kopieren" })).toBeInTheDocument();
  },
});

const quayWords: WordSettings = {
  schedule: { cantGoHere: (reasons) => `Hier geht es nicht. ${reasons}.` },
  berthPlan: {
    overlaps: (vessel) => `Überschneidet sich mit ${vessel}`,
    freeCranes: "Freie Kräne",
  },
};

/** A plan that refuses an overlap also refuses it in another language. */
export const ShippingInAnotherLanguage = meta.story({
  name: "Shipping in Another Language",
  render: () => (
    <FormatProvider words={quayWords}>
      <BerthPlan
        label="South Terminal"
        quay={quay}
        vessels={vessels}
        timeZone={PORT_ZONE}
        defaultDate={PORT_TODAY}
        cranes={11}
        whenBusy="block"
        onChange={async () => {
          throw new Error("Nothing may be saved here.");
        }}
      />
    </FormatProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("Freie Kräne")[0]).toBeVisible();
    canvas.getByRole("button", { name: /^Vera Pearl/ }).focus();
    // Down the quay until she lies where another vessel is.
    await userEvent.keyboard(` ${"{ArrowDown}".repeat(20)} `);
    await waitFor(() =>
      expect(document.body).toHaveTextContent(/Hier geht es nicht\. Überschneidet sich mit Vera/),
    );
    await userEvent.keyboard("{Escape}");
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
