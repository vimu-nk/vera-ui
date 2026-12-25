import { FormattedValue, PrintSheet, PrintTable } from "@vera-ui/react";

const goods = ["Office Chair", "Standing Desk", "Filing Cabinet", "Meeting Table", "Desk Lamp"];
const lines = Array.from({ length: 24 }, (_, i) => ({
  id: String(i),
  item: `${goods[i % goods.length]}, ${i % 2 === 0 ? "Oak" : "Black"}`,
  quantity: (i % 7) + 1,
  price: 45 + (i % 9) * 21.5,
}));
const money = (value: number) => <FormattedValue value={value} type="currency" />;
const total = lines.reduce((sum, line) => sum + line.quantity * line.price, 0);

export default function Example() {
  return (
    <PrintSheet
      title="Invoice INV-2041"
      runningHeader="Invoice INV-2041"
      footer="Vera Works, 42 Baltimore Street, New York, NY 10011"
      className="h-[36rem]"
    >
      <div className="flex justify-between">
        <span className="type-heading-05">Invoice</span>
        <span>INV-2041</span>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <span>Lansdowne Traders, New York</span>
        <span className="text-end">Due January 20, 2027</span>
      </div>
      <PrintTable
        label="Invoice Lines"
        rows={lines}
        rowId={(line) => line.id}
        columns={[
          { id: "item", header: "Item", cell: (line) => line.item },
          {
            id: "quantity",
            header: "Quantity",
            width: "22mm",
            align: "end",
            cell: (line) => line.quantity,
          },
          {
            id: "amount",
            header: "Amount",
            width: "36mm",
            align: "end",
            cell: (line) => money(line.quantity * line.price),
          },
        ]}
        totals={[
          { label: "Subtotal", value: money(total) },
          { label: "Sales Tax 8%", value: money(total * 0.2) },
          { label: "Total", value: money(total * 1.2), strong: true },
        ]}
      />
      <p>Please pay by bank transfer and use the invoice number as the reference.</p>
    </PrintSheet>
  );
}
