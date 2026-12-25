import { DataTable, type DataTableColumn, useDataTable } from "@vera-ui/react";

interface Account {
  id: string;
  name: string;
  balance: number;
  inside?: Account[];
}

const accounts: Account[] = [
  {
    id: "1000",
    name: "Assets",
    balance: 486200,
    inside: [
      { id: "1100", name: "Bank Accounts", balance: 214900 },
      { id: "1200", name: "Money Owed to Us", balance: 98300 },
      { id: "1500", name: "Vans and Trucks", balance: 173000 },
    ],
  },
  {
    id: "2000",
    name: "Debts",
    balance: -121400,
    inside: [
      { id: "2100", name: "Unpaid Bills", balance: -46400 },
      { id: "2300", name: "Bank Loan", balance: -75000 },
    ],
  },
];
const columns: DataTableColumn<Account>[] = [
  { id: "name", header: "Account" },
  { id: "id", header: "Number" },
  { id: "balance", header: "Balance", type: "money" },
];
const getChildren = (account: Account) => account.inside;

export default function Example() {
  const table = useDataTable({
    rows: accounts,
    columns,
    getChildren,
    unfolded: ["1000"],
    noun: ["account", "accounts"],
    paging: "none",
  });
  return <DataTable table={table} label="Accounts" />;
}
