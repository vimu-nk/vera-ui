import { Button, CopyButton, type ImportField, ImportSteps } from "@vera-ui/react";

const fields: ImportField[] = [
  {
    id: "id",
    label: "Employee ID",
    required: true,
    unique: true,
    aliases: ["Staff No"],
    example: "E-1042",
  },
  { id: "name", label: "Full Name", required: true, aliases: ["Name"], example: "Diana Holt" },
  { id: "email", label: "Email", type: "email", example: "diana@vera-works.example" },
  {
    id: "department",
    label: "Department",
    type: "choice",
    required: true,
    example: "Finance",
    options: [
      { value: "finance", label: "Finance" },
      { value: "transport", label: "Transport" },
      { value: "warehouse", label: "Warehouse" },
    ],
  },
];
/** As a spreadsheet puts them on the clipboard. */
const rows = [
  ["Staff No", "Name", "Work Mail", "Dept"],
  ["E-1101", "Isabel Shaw", "isabel@vera-works.example", "Warehouse"],
  ["E-1102", "Kevin Mason", "kevin@vera-works.example", "Warehuose"],
  ["E-1103", "", "karen@vera-works.example", "Finance"],
  ["E-1104", "Craig Allen", "craig@vera-works.example", "Transport"],
];

export default function Example() {
  return (
    <div className="grid gap-4">
      <CopyButton
        value={rows.map((row) => row.join("\t")).join("\n")}
        label="Copy Four Rows"
        className="justify-self-start"
      />
      <ImportSteps
        label="Employees"
        fields={fields}
        onImport={async (rows, { onProgress }) => {
          for (let done = 1; done <= rows.length; done += 1) {
            await new Promise((next) => setTimeout(next, 150));
            onProgress(done);
          }
          return { added: rows.length };
        }}
        doneAction={<Button>Show Employees</Button>}
      />
    </div>
  );
}
