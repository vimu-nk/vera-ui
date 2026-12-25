import { RepeatingRows, TextInput } from "@vera-ui/react";
import { useRef, useState } from "react";

interface Passenger {
  id: string;
  name: string;
  seat: string;
}

export default function Example() {
  const [rows, setRows] = useState<Passenger[]>([
    { id: "1", name: "Grace Oakley", seat: "4A" },
    { id: "2", name: "", seat: "" },
  ]);
  const next = useRef(3);
  return (
    <RepeatingRows
      className="w-full min-w-0 md:w-[34rem]"
      label="Passengers"
      itemName="Passenger"
      rows={rows}
      onRowsChange={setRows}
      rowId={(row) => row.id}
      createRow={() => ({ id: `${next.current++}`, name: "", seat: "" })}
      columns={[
        {
          id: "name",
          header: "Name",
          control: ({ row, set }) => (
            <TextInput value={row.name} onChange={(event) => set({ name: event.target.value })} />
          ),
        },
        {
          id: "seat",
          header: "Seat",
          width: "6rem",
          control: ({ row, set }) => (
            <TextInput value={row.seat} onChange={(event) => set({ seat: event.target.value })} />
          ),
        },
      ]}
    />
  );
}
