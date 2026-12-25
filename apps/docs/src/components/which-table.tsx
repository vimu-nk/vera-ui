import { ArrowRight } from "@phosphor-icons/react";
import {
  Card,
  ComparisonTable,
  DataGrid,
  DataTable,
  type DataTableColumn,
  Icon,
  ItemList,
  KeyValueList,
  Table,
  TableBody,
  TableCell,
  TableHeaderCell,
  TableRow,
  useCellEditing,
  useDataTable,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { type Answer, WhichOne } from "./which-one";

interface Order {
  id: string;
  customer: string;
  total: number;
}
const ORDERS: Order[] = [
  { id: "4471", customer: "Brightwell Tires", total: 1840 },
  { id: "4470", customer: "Camden Harbor", total: 920 },
  { id: "4469", customer: "Orchid Print House", total: 310 },
];
const COLUMNS: DataTableColumn<Order>[] = [
  { id: "id", header: "Order" },
  { id: "customer", header: "Customer" },
  { id: "total", header: "Total", type: "money" },
];

function Rows(): ReactElement {
  const table = useDataTable({ rows: ORDERS, columns: COLUMNS, paging: "none" });
  return <DataTable table={table} label="Orders" footer={false} />;
}

function Cells(): ReactElement {
  const [rows, setRows] = useState(ORDERS);
  const editing = useCellEditing<Order>({
    onSave: ([change]) =>
      setRows((now) =>
        now.map((row) => (row.id === change?.id ? { ...row, [change.column]: change.value } : row)),
      ),
  });
  const table = useDataTable({
    rows,
    columns: COLUMNS.map((column) => (column.id === "id" ? column : { ...column, edit: true })),
    editing,
    paging: "none",
  });
  return <DataGrid table={table} label="Orders" footer={false} />;
}

const ANSWERS: Answer[] = [
  {
    label: "Read a Few Facts",
    result: {
      name: "Table",
      href: "/components/table",
      why: "Nothing to sort, nothing to press. Quick to read and quick to load.",
      part: (
        <Table label="Delivery Times" hideLabel>
          <TableBody>
            <TableRow>
              <TableHeaderCell scope="row">Albany</TableHeaderCell>
              <TableCell>The next day</TableCell>
            </TableRow>
            <TableRow>
              <TableHeaderCell scope="row">Cleveland</TableHeaderCell>
              <TableCell>In two days</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      ),
    },
  },
  {
    label: "Find Something Among Many",
    question: "How do they know it?",
    answers: [
      {
        label: "By Its Numbers, Dates or Status",
        result: {
          name: "Data Table",
          href: "/components/data-table",
          why: "People sort it, filter it, check rows and open one.",
          part: <Rows />,
        },
      },
      {
        label: "By Its Name",
        result: {
          name: "Item List",
          href: "/components/item-list",
          why: "Calmer than a table when there is only a name and one more fact.",
          part: (
            <ItemList
              label="Orders"
              className="w-60"
              items={ORDERS.slice(0, 2).map(({ id, customer }) => ({
                id,
                title: `Order ${id}`,
                description: customer,
              }))}
            />
          ),
        },
      },
      {
        label: "By How It Looks",
        result: {
          name: "Card",
          href: "/components/card",
          why: "A picture is found faster than a line of text.",
          part: <Card title="Meeting Room 2" description="Eight people, with a screen" />,
        },
      },
    ],
  },
  {
    label: "Type In a Lot",
    result: {
      name: "Data Grid",
      href: "/components/data-grid",
      why: "Arrow keys, ranges, fill down and paste, as in a spreadsheet.",
      part: <Cells />,
    },
  },
  {
    label: "Choose Between Two or Three",
    result: {
      name: "Comparison Table",
      href: "/components/comparison-table",
      why: "The things are columns, so people read each fact across.",
      part: (
        <ComparisonTable
          label="Vans"
          items={[
            { name: "E-Transit", load: 1616 },
            { name: "Vivaro", load: 1226 },
          ]}
          itemId={(van) => van.name}
          itemName={(van) => van.name}
          facts={[
            { id: "load", header: "Can Carry", type: "unit", unit: "kilogram", better: "higher" },
          ]}
        />
      ),
    },
  },
  {
    label: "Look at One Record",
    result: {
      name: "Key-Value List",
      href: "/components/key-value-list",
      why: "One record is no table. Labels and values are easier to read.",
      part: (
        <KeyValueList
          items={[
            { label: "Customer", value: "Brightwell Tires" },
            { label: "City", value: "Albany" },
          ]}
        />
      ),
    },
  },
];

/** Leads to the table that fits what people do with the rows. */
export function WhichTable(): ReactElement {
  return (
    <WhichOne
      question="What do people do with it?"
      answers={ANSWERS}
      icon={<Icon icon={ArrowRight} />}
    />
  );
}
