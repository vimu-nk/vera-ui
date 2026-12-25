import { Trash } from "@phosphor-icons/react";
import { ConfirmPopover, IconButton } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [rows, setRows] = useState(["Winter Tires", "Fitting", "Wheel Balance"]);
  return (
    <ul className="w-64">
      {rows.map((row) => (
        <li
          key={row}
          className="flex items-center justify-between border-border-subtle-01 border-b py-1 type-body-01"
        >
          {row}
          <ConfirmPopover
            title="Remove This Line?"
            confirmLabel="Remove"
            onConfirm={() => setRows(rows.filter((each) => each !== row))}
          >
            <IconButton size="sm" icon={Trash} label={`Remove ${row}`} />
          </ConfirmPopover>
        </li>
      ))}
    </ul>
  );
}
