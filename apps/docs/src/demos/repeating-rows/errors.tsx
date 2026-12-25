import { RepeatingRows, TextInput } from "@vera-ui/react";
import { useState } from "react";

interface Contact {
  id: string;
  name: string;
  phone: string;
}

export default function Example() {
  const [rows, setRows] = useState<Contact[]>([
    { id: "1", name: "Alice Whitman", phone: "(212) 555-0123" },
    { id: "2", name: "Tom Beckett", phone: "" },
  ]);
  return (
    <RepeatingRows
      className="w-full min-w-0 md:w-[34rem]"
      label="Who to Call"
      itemName="Contact"
      rows={rows}
      onRowsChange={setRows}
      rowId={(row) => row.id}
      createRow={() => ({ id: `${Date.now()}`, name: "", phone: "" })}
      errors={{
        "2": rows.find(({ id }) => id === "2")?.phone
          ? undefined
          : { phone: "Add a number for Tom." },
      }}
      columns={[
        {
          id: "name",
          header: "Name",
          control: ({ row, set }) => (
            <TextInput value={row.name} onChange={(event) => set({ name: event.target.value })} />
          ),
        },
        {
          id: "phone",
          header: "Phone",
          control: ({ row, set }) => (
            <TextInput
              type="tel"
              value={row.phone}
              onChange={(event) => set({ phone: event.target.value })}
            />
          ),
        },
      ]}
    />
  );
}
