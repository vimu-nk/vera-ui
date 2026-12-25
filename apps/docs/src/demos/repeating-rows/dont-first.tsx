import { RepeatingRows, TextInput } from "@vera-ui/react";
import { useState } from "react";

const start = ["1", "2", "3", "4", "5"].map((id) => ({ id, item: "" }));

export default function Example() {
  const [rows, setRows] = useState(start);
  return (
    <RepeatingRows
      className="w-64"
      label="Things to Bring"
      reorder={false}
      rows={rows}
      onRowsChange={setRows}
      rowId={(row) => row.id}
      createRow={() => ({ id: `${Date.now()}`, item: "" })}
      columns={[
        {
          id: "item",
          header: "Item",
          control: ({ row, set }) => (
            <TextInput value={row.item} onChange={(event) => set({ item: event.target.value })} />
          ),
        },
      ]}
    />
  );
}
