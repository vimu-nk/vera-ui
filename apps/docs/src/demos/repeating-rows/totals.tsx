import { LiveValue, NumberInput, RepeatingRows, TextInput } from "@vera-ui/react";
import { useRef, useState } from "react";

interface Line {
  id: string;
  what: string;
  count: number;
  price: number;
}

export default function Example() {
  const [rows, setRows] = useState<Line[]>([
    { id: "1", what: "Winter Tires", count: 4, price: 82 },
    { id: "2", what: "Fitting", count: 1, price: 45 },
  ]);
  const next = useRef(3);
  const total = rows.reduce((sum, { count, price }) => sum + count * price, 0);
  const dollars = { type: "currency" } as const;
  return (
    <RepeatingRows
      className="w-full min-w-0 md:w-[40rem]"
      label="Invoice Lines"
      rows={rows}
      onRowsChange={setRows}
      rowId={(row) => row.id}
      createRow={() => ({ id: `${next.current++}`, what: "", count: 1, price: 0 })}
      columns={[
        {
          id: "what",
          header: "What",
          control: ({ row, set }) => (
            <TextInput value={row.what} onChange={(event) => set({ what: event.target.value })} />
          ),
        },
        {
          id: "count",
          header: "Quantity",
          width: "7rem",
          align: "end",
          control: ({ row, set }) => (
            <NumberInput
              steppers={false}
              min={0}
              value={row.count}
              onValueChange={(count) => set({ count: count ?? 0 })}
            />
          ),
        },
        {
          id: "price",
          header: "Price",
          width: "7rem",
          align: "end",
          control: ({ row, set }) => (
            <NumberInput
              steppers={false}
              min={0}
              value={row.price}
              onValueChange={(price) => set({ price: price ?? 0 })}
            />
          ),
        },
        {
          id: "amount",
          header: "Amount",
          width: "7rem",
          align: "end",
          output: true,
          control: ({ row }) => <LiveValue value={row.count * row.price} {...dollars} />,
        },
      ]}
      totals={[{ label: "Total", value: <LiveValue value={total} {...dollars} />, strong: true }]}
    />
  );
}
