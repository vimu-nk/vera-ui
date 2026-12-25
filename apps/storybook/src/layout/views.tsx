import { Button, KeyValueList, Lozenge, type SplitColumn } from "@vera-ui/react";
import { type Invoice, invoices } from "./data";

/** A plain list of invoices that people can open. */
export function Rows({
  list,
  current,
  onOpen,
}: {
  list: readonly Invoice[];
  current?: string;
  onOpen: (id: string) => void;
}) {
  return (
    <ul className="m-0 list-none divide-y divide-border-subtle-01 p-0">
      {list.map((each) => (
        <li key={each.id}>
          <button
            type="button"
            aria-current={each.id === current || undefined}
            onClick={() => onOpen(each.id)}
            className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-start outline-none hover:bg-layer-hover-01 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus aria-[current]:bg-layer-selected-01"
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate type-body-compact-01 font-medium">
                {each.customer}
              </span>
              <span className="block type-helper-01 text-text-secondary tabular-nums">
                Invoice {each.id}, due {each.due}
              </span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1">
              <span className="type-body-compact-01 tabular-nums">{each.amount}</span>
              <Lozenge tone={each.tone}>{each.status}</Lozenge>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The columns for a path such as `2087/customer`. */
export function invoiceColumns(open: readonly string[], go: (path: string[]) => void) {
  const record = invoices.find((each) => each.id === open[0]);
  const columns: SplitColumn[] = [
    {
      id: "list",
      title: "All Invoices",
      note: invoices.length,
      content: <Rows list={invoices} current={record?.id} onOpen={(id) => go([id])} />,
    },
  ];
  if (record)
    columns.push({
      id: "invoice",
      title: `Invoice ${record.id}`,
      padding: "md",
      content: (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="type-heading-03 tabular-nums">{record.amount}</span>
            <Lozenge tone={record.tone}>{record.status}</Lozenge>
          </div>
          <KeyValueList
            columns={2}
            items={[
              {
                label: "Customer",
                value: (
                  <button
                    type="button"
                    onClick={() => go([record.id, "customer"])}
                    className="cursor-pointer rounded-control font-medium text-link-text outline-none hover:underline focus-visible:outline-2 focus-visible:outline-focus"
                  >
                    {record.customer}
                  </button>
                ),
              },
              { label: "Due Date", value: record.due },
              { label: "Owner", value: "Diana Foster" },
              { label: "Payment Terms", value: "14 days" },
            ]}
          />
          <dl className="m-0 divide-y divide-border-subtle-01 border-border-subtle-01 border-y type-body-compact-01">
            {record.lines.map(([name, amount, price]) => (
              <div key={name} className="flex items-center gap-3 py-2">
                <dt className="min-w-0 flex-1">
                  {name} <span className="text-text-secondary tabular-nums">× {amount}</span>
                </dt>
                <dd className="m-0 tabular-nums">{price}</dd>
              </div>
            ))}
          </dl>
        </div>
      ),
      footer: (
        <div className="flex justify-end gap-2">
          <Button variant="secondary">Send Back</Button>
          <Button>Approve</Button>
        </div>
      ),
    });
  if (record && open[1])
    columns.push({
      id: "customer",
      title: record.customer,
      padding: "md",
      content: (
        <KeyValueList
          items={[
            { label: "Customer Since", value: "March 2019" },
            { label: "Open Invoices", value: "3" },
            { label: "Credit Limit", value: "$20,000" },
            { label: "Contact", value: "Scott King" },
            { label: "Address", value: "42 Baltimore Road, New York" },
          ]}
        />
      ),
    });
  return columns;
}
