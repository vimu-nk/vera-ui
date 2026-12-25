import { Receipt } from "@phosphor-icons/react";
import {
  EmptyState,
  FormattedValue,
  ItemList,
  KeyValueList,
  Page,
  PageHeader,
  SplitView,
} from "@vera-ui/react";
import { useState } from "react";
import { invoices } from "../invoices";

export default function Example() {
  const [open, setOpen] = useState<string | null>("INV-2042");
  const invoice = invoices.find((each) => each.id === open);
  return (
    <Page fill header={<PageHeader title="Invoices" />}>
      <SplitView
        columns={[
          {
            id: "list",
            title: "All Invoices",
            note: invoices.length,
            width: 280,
            content: (
              <ItemList
                label="All Invoices"
                items={invoices.map((each) => ({
                  id: each.id,
                  title: each.customer,
                  description: each.id,
                  selected: each.id === open,
                  onClick: () => setOpen(each.id),
                }))}
              />
            ),
          },
          ...(invoice
            ? [
                {
                  id: "invoice",
                  title: invoice.id,
                  padding: "md" as const,
                  content: (
                    <KeyValueList
                      items={[
                        { label: "Customer", value: invoice.customer },
                        { label: "City", value: invoice.city },
                        {
                          label: "Amount",
                          value: <FormattedValue value={invoice.amount} type="currency" />,
                        },
                      ]}
                    />
                  ),
                },
              ]
            : []),
        ]}
        onClose={() => setOpen(null)}
        empty={
          <EmptyState size="sm" icon={Receipt} title="No Invoice Open">
            Choose one from the list to see it here.
          </EmptyState>
        }
      />
    </Page>
  );
}
