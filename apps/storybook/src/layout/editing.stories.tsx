import {
  Avatar,
  type ConflictField,
  Container,
  EditConflict,
  FormattedValue,
  InlineEdit,
  LiveValue,
  Lozenge,
  NumberInput,
  Page,
  PageHeader,
  type PresentPerson,
  RecordPresence,
  RepeatingRows,
  Select,
  TextInput,
} from "@vera-ui/react";
import { type ReactElement, type ReactNode, useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { ago } from "../data-display/data";
import { expectInLine } from "../forms/in-line";
import { people } from "./data";
import { settled, wait } from "./settled";

const meta = preview.meta({
  title: "Layout/Edit in Place",
  component: InlineEdit,
  parameters: { layout: "padded" },
});

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-w-0 flex-col items-start gap-0.5">
    <span className="type-label-01 text-text-secondary">{label}</span>
    <span className="max-w-full type-body-compact-01">{children}</span>
  </div>
);

function Employee(): ReactElement {
  const [record, setRecord] = useState({
    name: "Diana Foster",
    title: "Accountant",
    department: "finance",
    pay: 1850,
    phone: "",
    note: "Works from Albany on Fridays.\nSpeaks English, Welsh and French.",
  });
  const save =
    <K extends keyof typeof record>(key: K) =>
    async (value: (typeof record)[K]) => {
      await wait();
      if (value === "Fail") return "The server said no. Try again in a moment.";
      setRecord((now) => ({ ...now, [key]: value }));
    };
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5 pb-16">
      <div className="flex items-center gap-3">
        <Avatar name={record.name} image={people.diana.image} size="xl" decorative />
        <h2 className="m-0 min-w-0 type-heading-04">
          <InlineEdit
            label="Name"
            value={record.name}
            onSave={save("name")}
            validate={(value) => (value ? null : "Enter a name.")}
          />
        </h2>
      </div>
      <Container title="Employment">
        <div className="grid gap-5 md:grid-cols-2">
          <Fact label="Job Title">
            <InlineEdit
              label="Job Title"
              value={record.title}
              onSave={save("title")}
              validate={(value) => (value ? null : "Enter a job title.")}
            />
          </Fact>
          <Fact label="Department">
            <InlineEdit
              label="Department"
              value={record.department}
              onSave={save("department")}
              display={(value) =>
                ({ finance: "Finance", hr: "Human Resources", sales: "Sales" })[value]
              }
              options={[
                { value: "finance", label: "Finance" },
                { value: "hr", label: "Human Resources" },
                { value: "sales", label: "Sales" },
              ]}
            />
          </Fact>
          <Fact label="Base Pay">
            <InlineEdit
              label="Base Pay"
              value={record.pay}
              onSave={save("pay")}
              validate={(value) => (value > 0 ? null : "Enter an amount above 0.")}
              display={(value) => <FormattedValue value={value} type="currency" />}
              editor={({ value, onValueChange, label, describedBy }) => (
                <NumberInput
                  aria-label={label}
                  aria-describedby={describedBy}
                  value={value}
                  onValueChange={(next) => onValueChange(next ?? 0)}
                  prefix="USD"
                  steppers={false}
                  width={10}
                />
              )}
            />
          </Fact>
          <Fact label="Phone">
            <InlineEdit
              label="Phone"
              value={record.phone}
              onSave={save("phone")}
              placeholder="Add a Phone Number"
            />
          </Fact>
          <div className="md:col-span-2">
            <Fact label="Note">
              <InlineEdit label="Note" value={record.note} onSave={save("note")} multiline />
            </Fact>
          </div>
        </div>
      </Container>
    </div>
  );
}

/**
 * Click any value to change it. Enter saves and Escape leaves it as it was. Type Fail as a job
 * title to see what happens when saving does not work.
 */
export const ChangeAValue = meta.story({
  name: "Inline Edit",
  render: () => <Employee />,
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: /Edit Job Title/ }));
    const field = screen.getByRole("textbox", { name: "Job Title" });
    await userEvent.clear(field);
    await userEvent.type(field, "Fail{Enter}");
    // Saving failed, and what was typed is still there.
    await expect(await screen.findByRole("alert")).toHaveTextContent("The server said no");
    const again = screen.getByRole("textbox", { name: "Job Title" });
    await expect(again).toHaveValue("Fail");
    await userEvent.clear(again);
    await userEvent.type(again, "Senior Accountant{Enter}");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /Edit Job Title/ })).toHaveTextContent(
        "Senior Accountant",
      ),
    );
    await userEvent.click(screen.getByRole("button", { name: /Edit Phone/ }));
    await userEvent.keyboard("077{Escape}");
    await expect(screen.getByRole("button", { name: /Edit Phone/ })).toHaveTextContent(
      "Add a Phone Number",
    );
    await userEvent.click(screen.getByRole("button", { name: /Edit Name/ }));
    await settled();
  },
});

interface Line {
  id: string;
  item: string;
  tax: string;
  quantity: number | null;
  price: number | null;
}
let made = 0;
const newLine = (line: Partial<Line> = {}): Line => {
  made += 1;
  return { item: "", tax: "sales", quantity: 1, price: null, ...line, id: `line-${made}` };
};
const money = { type: "currency" } as const;
const amount = (line: Line) => (line.quantity ?? 0) * (line.price ?? 0);

function InvoiceLines(): ReactElement {
  const [lines, setLines] = useState<Line[]>(() => [
    newLine({ item: "Office Chair", quantity: 12, price: 155 }),
    newLine({ item: "Standing Desk", quantity: 4, price: 570 }),
    newLine({ item: "Delivery to New York", quantity: 1, price: 125, tax: "none" }),
  ]);
  const total = lines.reduce((sum, line) => sum + amount(line), 0);
  const tax = lines
    .filter((line) => line.tax === "sales")
    .reduce((sum, line) => sum + amount(line) * 0.08, 0);
  return (
    <RepeatingRows
      label="Invoice Lines"
      rows={lines}
      onRowsChange={setLines}
      rowId={(line) => line.id}
      createRow={() => newLine()}
      copyRow={(line) => newLine(line)}
      max={20}
      columns={[
        {
          id: "item",
          header: "Item",
          width: "minmax(0,1fr)",
          required: true,
          control: ({ row, set }) => (
            <TextInput
              value={row.item}
              onChange={(event) => set({ item: event.currentTarget.value })}
            />
          ),
        },
        {
          id: "quantity",
          header: "Quantity",
          width: "6rem",
          control: ({ row, set }) => (
            <NumberInput
              value={row.quantity}
              onValueChange={(quantity) => set({ quantity })}
              min={0}
              steppers={false}
            />
          ),
        },
        {
          id: "price",
          header: "Unit Price",
          width: "8rem",
          control: ({ row, set }) => (
            <NumberInput
              value={row.price}
              onValueChange={(price) => set({ price })}
              min={0}
              steppers={false}
            />
          ),
        },
        {
          id: "tax",
          header: "Tax",
          width: "7rem",
          control: ({ row, set }) => (
            <Select
              items={[
                { value: "sales", label: "Sales Tax 8%" },
                { value: "none", label: "No Tax" },
              ]}
              value={row.tax}
              onValueChange={(tax) => set({ tax: String(tax) })}
            />
          ),
        },
        {
          id: "amount",
          header: "Amount",
          width: "8rem",
          align: "end",
          output: true,
          control: ({ row }) => <LiveValue value={amount(row)} {...money} />,
        },
      ]}
      totals={[
        { label: "Subtotal", value: <LiveValue value={total} {...money} /> },
        { label: "Sales Tax", value: <LiveValue value={tax} {...money} /> },
        { label: "Total", value: <LiveValue value={total + tax} {...money} />, strong: true },
      ]}
    />
  );
}

/** Enter goes down a line, and starts a new one after the last. Drag the number to move a line. */
export const Lines = meta.story({
  name: "Repeating Rows",
  render: () => (
    <div className="mx-auto max-w-5xl">
      <InvoiceLines />
    </div>
  ),
  play: async () => {
    const line = (name: string) => within(screen.getByRole("group", { name }));
    await userEvent.click(line("Line 3").getByLabelText(/Item/));
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(line("Line 4").getByLabelText(/Item/)).toHaveFocus());
    await userEvent.keyboard("Assembly");
    // Alt and an arrow moves the line, and the keyboard stays in it.
    await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}");
    await waitFor(() => expect(line("Line 3").getByLabelText(/Item/)).toHaveFocus());
    await expect(line("Line 3").getByLabelText(/Item/)).toHaveValue("Assembly");
    await userEvent.click(line("Line 2").getByRole("button", { name: "Remove Line 2" }));
    await expect(line("Line 2").getByLabelText(/Item/)).toHaveValue("Assembly");
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    await expect(line("Line 2").getByLabelText(/Item/)).toHaveValue("Standing Desk");
    await settled();
  },
});

const here: PresentPerson[] = [
  {
    id: "diana",
    ...people.diana,
    description: "Accountant",
    doing: "editing",
    part: "Pay Details",
    since: ago(0, 0, 3),
  },
  { id: "roger", ...people.roger, description: "Operations Lead", since: ago(0, 0, 12) },
];

const fields: ConflictField[] = [
  {
    id: "title",
    label: "Job Title",
    before: "Accountant",
    mine: "Senior Accountant",
    theirs: "Finance Lead",
  },
  {
    id: "pay",
    label: "Base Pay",
    before: 1850,
    mine: 2100,
    theirs: 2250,
    format: (value) => <FormattedValue value={value as number} {...money} />,
  },
  { id: "phone", label: "Phone", before: null, mine: null, theirs: "(212) 555-0123" },
  {
    id: "email",
    label: "Email",
    before: "d@lansdowne.example",
    mine: "diana@lansdowne.example",
    theirs: "d@lansdowne.example",
  },
];

function SharedRecord(): ReactElement {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState<Record<string, unknown> | null>(null);
  return (
    <Page
      header={
        <PageHeader
          title="Nicole Parker"
          status={
            <span className="flex items-center gap-2">
              <Lozenge tone="success">Active</Lozenge>
              <RecordPresence people={here} />
            </span>
          }
          action={{ id: "save", label: "Save Changes", onClick: () => setOpen(true) }}
        />
      }
    >
      <p className="m-0 type-body-01">
        {saved
          ? `Saved as ${String(saved.title)}, ${String(saved.phone)}.`
          : "Save Changes shows what happens when somebody else saved first."}
      </p>
      <EditConflict
        open={open}
        onOpenChange={setOpen}
        person={people.diana}
        savedAt={ago(0, 0, 2)}
        fields={fields}
        onResolve={async (values) => {
          await wait();
          setSaved(values);
          setOpen(false);
        }}
      />
    </Page>
  );
}

/** Who else is here, and what happens when two people change the same thing. */
export const TwoPeople = meta.story({
  name: "Record Presence",
  render: () => <SharedRecord />,
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Save Changes" }));
    const dialog = within(await screen.findByRole("dialog"));
    await settled();
    // Only what both changed is asked about.
    await expect(dialog.getAllByRole("radiogroup")).toHaveLength(2);
    await userEvent.click(dialog.getByRole("button", { name: "Save Changes" }));
    await expect(dialog.getByRole("status")).toHaveTextContent("2 left to choose");
    const title = within(dialog.getByRole("radiogroup", { name: "Job Title" }));
    const yours = title.getByRole("radio", { name: /Yours/ });
    await expectInLine(yours, title.getByText("Yours"));
    await userEvent.click(yours);
    await userEvent.click(
      within(dialog.getByRole("radiogroup", { name: "Base Pay" })).getByRole("radio", {
        name: /Diana/,
      }),
    );
    await expect(dialog.getByRole("status")).toHaveTextContent("All chosen");
    await settled();
  },
});

/** The faces and their words, as they stand in a Page Header. */
export const Faces = meta.story({
  name: "Who Is Here",
  render: () => (
    <div className="flex h-80 items-start justify-center">
      <RecordPresence people={here} />
    </div>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: /2 Others Here/ }));
    await screen.findByText(/Editing Pay Details/);
    await settled();
  },
});
