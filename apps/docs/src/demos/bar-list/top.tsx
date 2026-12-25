import { BarList } from "@vera-ui/react";
import { SHORT, spending } from "../business";

export default function Example() {
  return (
    <BarList
      label="Spending by Department"
      items={spending.map((row) => ({ label: row.department, value: row.spent }))}
      format={SHORT}
      limit={4}
      showShare
      className="w-[28rem] max-w-full"
    />
  );
}
