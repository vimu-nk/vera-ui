import {
  Button,
  FormattedValue,
  type ImportField,
  ImportSteps,
  Page,
  PageBreak,
  PageHeader,
  PrintSheet,
  type PrintSheetProps,
  PrintTable,
} from "@vera-ui/react";
import type { ReactElement } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled, wait } from "./settled";

const meta = preview.meta({
  title: "Layout/Import and Print",
  component: ImportSteps,
  parameters: { layout: "fullscreen" },
});

const fields: ImportField[] = [
  {
    id: "employeeId",
    label: "Employee ID",
    required: true,
    unique: true,
    aliases: ["Staff No"],
    example: "E-1042",
  },
  { id: "name", label: "Full Name", required: true, aliases: ["Name"], example: "Nicole Parker" },
  { id: "email", label: "Email", type: "email", example: "nicole@lansdowne.example" },
  {
    id: "department",
    label: "Department",
    type: "choice",
    required: true,
    example: "Finance",
    options: [
      { value: "finance", label: "Finance" },
      { value: "hr", label: "Human Resources", aliases: ["HR"] },
      { value: "operations", label: "Operations" },
      { value: "sales", label: "Sales" },
    ],
  },
  { id: "start", label: "Start Date", type: "date", example: "04/03/2026" },
  { id: "pay", label: "Base Pay", type: "number", example: "1850" },
];

const file = `Staff No,Name,Work Mail,Dept,Start Date,Base Pay,Shoe Size
E-1001,Nicole Parker,nicole@lansdowne.example,Finance,04/03/2019,"2,450",38
E-1002,Roger Bennett,roger@lansdowne.example,Operations,11/06/2020,"2,100",42
E-1003,Diana Foster,diana@lansdowne.example,HR,02/09/2021,"1,850",37
E-1004,Kevin Shaw,kevin@lansdowne.example,Finanace,09/01/2022,"1,400",43
E-1005,Theresa Jefferson,theresa@lansdowne.example,Finanace,07/02/2022,"1,520",36
E-1006,Matthew Richards,richards at lansdowne.example,Operations,10/10/2022,"1,495",41
E-1007,Penny Selby,penny@lansdowne.example,Finanace,05/04/2023,"1,380",37
E-1007,Sandra Winslow,sandra@lansdowne.example,Sales,08/05/2023,abc,38
E-1009,Craig Dixon,craig@lansdowne.example,Warehouse,06/11/2024,"1,210",44
E-1010,Isabel Goodwin,isabel@lansdowne.example,Sales,03/12/2025,"1,180",39
`;

function Employees(): ReactElement {
  return (
    <Page header={<PageHeader title="Import Employees" sticky={false} />}>
      <ImportSteps
        label="Employees"
        fields={fields}
        matchBy="employeeId"
        findExisting={async (ids) => {
          await wait(200);
          return ids.filter((id) => ["E-1001", "E-1002"].includes(id));
        }}
        onImport={async (rows, { onProgress }) => {
          for (let done = 1; done <= rows.length; done += 1) {
            await wait(60);
            onProgress(done);
          }
          const updated = rows.filter((row) => row.update).length;
          return { added: rows.length - updated, updated };
        }}
        doneAction={<Button>Show Employees</Button>}
      />
    </Page>
  );
}

const upload = async () => {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]');
  if (!input) throw new Error("There is no file field");
  await userEvent.upload(input, new File([file], "Employees.csv", { type: "text/csv" }));
  await screen.findByRole("heading", { name: "Match the Columns" });
};

/** The columns match themselves, also when a name is different or only the values say it. */
export const MatchColumns = meta.story({
  name: "Import, Match Columns",
  render: () => <Employees />,
  play: async () => {
    await upload();
    await expect(screen.getByRole("combobox", { name: "Field for Dept" })).toHaveTextContent(
      "Department",
    );
    await expect(screen.getByRole("combobox", { name: "Field for Work Mail" })).toHaveTextContent(
      "Email",
    );
    await settled();
  },
});

/** One wrong word in many rows is fixed once. The rest is fixed right in the table. */
export const FixProblems = meta.story({
  name: "Import, Fix Problems",
  render: () => <Employees />,
  play: async () => {
    await upload();
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByRole("heading", { name: "Fix What Is Wrong" });
    await expect(screen.getByText("2 rows are in Employees already.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Use Finance" }));
    const mail = screen.getByRole("textbox", { name: "Email, Row 7" });
    await userEvent.clear(mail);
    await userEvent.type(mail, "richards@lansdowne.example{Enter}");
    await userEvent.click(screen.getByRole("button", { name: /^Import \d/ }));
    await expect(await screen.findByRole("alert")).toHaveTextContent("still need");
    await settled();
  },
});

/** Rows left out can be downloaded, with the reason, to fix later. */
export const ImportDone = meta.story({
  name: "Import, Done",
  render: () => <Employees />,
  play: async () => {
    await upload();
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    await userEvent.click(await screen.findByRole("button", { name: "Use Finance" }));
    await userEvent.click(screen.getByRole("button", { name: "Leave Out 3 Rows" }));
    await userEvent.click(screen.getByRole("button", { name: "Import 7 Rows" }));
    await waitFor(
      () => expect(screen.getByRole("heading", { name: "Employees Imported" })).toHaveFocus(),
      { timeout: 4000 },
    );
    await expect(screen.getByText(/5 rows added, 2 rows updated, 3 rows left out/)).toBeVisible();
    await settled();
  },
});

export const ImportStart = meta.story({ name: "Import, Upload", render: () => <Employees /> });

const goods = ["Office Chair", "Standing Desk", "Filing Cabinet", "Meeting Table", "Desk Lamp"];
const lines = Array.from({ length: 42 }, (_, i) => ({
  id: String(i),
  item: `${goods[i % goods.length]}, ${i % 2 === 0 ? "Oak" : "Black"}`,
  quantity: (i % 7) + 1,
  price: 45 + (i % 9) * 21.5,
}));
const USD = (value: number) => <FormattedValue value={value} type="currency" />;
const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.price, 0);

function InvoicePaper(props: Partial<PrintSheetProps>): ReactElement {
  return (
    <PrintSheet
      title="Invoice INV-2041"
      runningHeader={
        <>
          <span>Invoice INV-2041</span>
          <span>Lansdowne Traders</span>
        </>
      }
      footer="Vera Office Supplies, 42 Baltimore Road, New York"
      className="h-dvh rounded-none border-0"
      {...props}
    >
      <div className="flex items-start justify-between gap-8">
        <div>
          <div className="type-heading-05">Invoice</div>
          <div className="text-text-secondary">INV-2041</div>
        </div>
        <div className="text-end">
          <div className="font-semibold">Vera Office Supplies</div>
          <div className="text-text-secondary">42 Baltimore Road, New York</div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <div className="text-text-secondary">Bill To</div>
          Lansdowne Traders
        </div>
        <div>
          <div className="text-text-secondary">Invoice Date</div>
          December 21, 2026
        </div>
        <div>
          <div className="text-text-secondary">Due Date</div>
          January 20, 2027
        </div>
      </div>
      <PrintTable
        label="Invoice Lines"
        rows={lines}
        rowId={(line) => line.id}
        columns={[
          { id: "number", header: "No.", width: "12mm", cell: (_, index) => index + 1 },
          { id: "item", header: "Item", cell: (line) => line.item },
          {
            id: "quantity",
            header: "Quantity",
            width: "22mm",
            align: "end",
            cell: (line) => line.quantity,
          },
          {
            id: "price",
            header: "Unit Price",
            width: "32mm",
            align: "end",
            cell: (line) => USD(line.price),
          },
          {
            id: "amount",
            header: "Amount",
            width: "36mm",
            align: "end",
            cell: (line) => USD(line.quantity * line.price),
          },
        ]}
        totals={[
          { label: "Subtotal", value: USD(subtotal) },
          { label: "Sales Tax 8%", value: USD(subtotal * 0.08) },
          { label: "Total", value: USD(subtotal * 1.08), strong: true },
        ]}
      />
      <p className="m-0">
        Please pay by bank transfer to Commercial Bank, account 8001 2345, and use the invoice
        number as the reference. Thank you for your business.
      </p>
      <PageBreak />
      <div>
        <div className="mb-2 type-heading-02">Terms of Sale</div>
        Goods stay ours until they are paid in full. Tell us within 7 days when something arrives
        broken, and we replace it without cost.
      </div>
    </PrintSheet>
  );
}

/** The header of the table comes back on every page, and the totals stay with the last row. */
export const Invoice = meta.story({
  name: "Print Sheet",
  render: () => <InvoicePaper />,
  play: async () => {
    const pages = await screen.findAllByRole("listitem");
    await expect(pages).toHaveLength(3);
    const second = within(pages[1] as HTMLElement);
    await expect(second.getByRole("columnheader", { name: "Quantity" })).toBeInTheDocument();
    await expect(second.getByText("Page 2 of 3")).toBeInTheDocument();
    await expect(second.getByRole("rowheader", { name: "Total" })).toBeInTheDocument();
    await settled();
  },
});
