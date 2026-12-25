import {
  ActionBar,
  Breadcrumbs,
  Button,
  Checkbox,
  DatePicker,
  Field,
  FileUpload,
  Form,
  FormLayout,
  FormRow,
  FormSection,
  LiveValue,
  NumberInput,
  Page,
  PageHeader,
  RadioGroup,
  RepeatingRows,
  Result,
  Select,
  TextArea,
  TextInput,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { wait } from "../layout/wait";
import type { PageArgs } from "./frame";

interface Line {
  id: number;
  item: string;
  quantity: number | null;
  price: number | null;
}
const money = { type: "currency", decimals: 2 } as const;
const amount = (line: Line) => (line.quantity ?? 0) * (line.price ?? 0);
/** Above this a second person has to agree. */
const LIMIT = 5_000;

/** A long form in parts, with the total and the way out always in reach at the bottom. */
export function FormPage({ go }: PageArgs): ReactElement {
  const [lines, setLines] = useState<Line[]>([
    { id: 1, item: "Office Chair", quantity: 12, price: 155 },
    { id: 2, item: "Standing Desk", quantity: 4, price: 570 },
  ]);
  const [state, setState] = useState<"open" | "saving" | "sent">("open");
  const [errors, setErrors] = useState<Record<string, Record<string, string>>>({});
  const sum = lines.reduce((all, line) => all + amount(line), 0);
  const tax = sum * 0.08;
  const total = sum + tax;

  const checkLines = () => {
    const found = Object.fromEntries(
      lines
        .filter((line) => !line.item || !line.price)
        .map((line) => [
          line.id,
          {
            ...(line.item ? {} : { item: "Enter an item." }),
            ...(line.price ? {} : { price: "Enter a price." }),
          },
        ]),
    );
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  if (state === "sent")
    return (
      <Page width="reading">
        <Result
          status="success"
          title="Order PO-1183 Was Sent"
          actions={
            <>
              <Button onClick={() => go("home")}>Go to Home</Button>
              <Button variant="secondary" onClick={() => setState("open")}>
                Make Another Order
              </Button>
            </>
          }
        >
          {total > LIMIT
            ? "Roger Bennett has to agree first. We tell you as soon as that happens."
            : "The supplier gets it by email in a minute."}
        </Result>
      </Page>
    );

  return (
    <Page
      header={
        <PageHeader
          title="New Purchase Order"
          description="Everything is needed unless it says optional."
          breadcrumbs={
            <Breadcrumbs
              items={[
                { label: "Home", href: "home" },
                { label: "Purchase Orders", href: "orders" },
                { label: "New" },
              ]}
            />
          }
        />
      }
      footer={
        <ActionBar
          start={
            <span className="flex items-baseline gap-2">
              <span className="type-label-01 text-text-secondary">Total</span>
              <LiveValue value={total} {...money} className="type-heading-02" />
            </span>
          }
          note={total > LIMIT ? "Above $5,000, so Roger Bennett has to agree." : undefined}
        >
          <Button variant="secondary" onClick={() => go("home")}>
            Cancel
          </Button>
          <Button type="submit" form="order" loading={state === "saving"}>
            Send Order
          </Button>
        </ActionBar>
      }
    >
      <Form
        id="order"
        onSubmitCapture={checkLines}
        onFormSubmit={async () => {
          if (!checkLines()) return;
          setState("saving");
          await wait(700);
          setState("sent");
        }}
      >
        <FormLayout>
          <FormSection title="Supplier" description="Who you buy from, and who pays for it.">
            <Field
              label="Supplier"
              name="supplier"
              required
              messages={{ valueMissing: "Choose a supplier." }}
            >
              <Select
                placeholder="Choose a Supplier"
                items={[
                  { value: "albion", label: "Albion Office Supplies" },
                  { value: "paper", label: "Dover Paper Mills" },
                  { value: "baltimore", label: "Baltimore Print House" },
                ]}
              />
            </Field>
            <FormRow>
              <Field
                label="Department"
                name="department"
                required
                messages={{ valueMissing: "Choose who pays." }}
              >
                <Select
                  defaultValue="sales"
                  items={[
                    { value: "finance", label: "Finance" },
                    { value: "hr", label: "Human Resources" },
                    { value: "sales", label: "Sales" },
                  ]}
                />
              </Field>
              <Field label="Your Reference" name="reference" optional>
                <TextInput placeholder="ALBANY-04" />
              </Field>
            </FormRow>
          </FormSection>
          <FormSection
            title="Items"
            description="Enter goes to the next line, and starts a new one after the last."
            wide
          >
            <RepeatingRows
              label="Order Lines"
              itemName="Item"
              rows={lines}
              onRowsChange={(next) => {
                setLines(next);
                setErrors({});
              }}
              rowId={(line) => String(line.id)}
              createRow={() => ({ id: Date.now(), item: "", quantity: 1, price: null })}
              min={1}
              errors={errors}
              columns={[
                {
                  id: "item",
                  header: "Item",
                  width: "minmax(0,1fr)",
                  required: true,
                  control: ({ row, set }) => (
                    <TextInput
                      value={row.item}
                      onChange={(event) => set({ item: event.currentTarget.value })}
                    />
                  ),
                },
                {
                  id: "quantity",
                  header: "Quantity",
                  width: "6rem",
                  control: ({ row, set }) => (
                    <NumberInput
                      value={row.quantity}
                      onValueChange={(quantity) => set({ quantity })}
                      min={1}
                      steppers={false}
                    />
                  ),
                },
                {
                  id: "price",
                  header: "Unit Price",
                  width: "8rem",
                  required: true,
                  control: ({ row, set }) => (
                    <NumberInput
                      value={row.price}
                      onValueChange={(price) => set({ price })}
                      min={0}
                      steppers={false}
                    />
                  ),
                },
                {
                  id: "amount",
                  header: "Amount",
                  width: "9rem",
                  align: "end",
                  output: true,
                  control: ({ row }) => <LiveValue value={amount(row)} {...money} />,
                },
              ]}
              totals={[
                { label: "Subtotal", value: <LiveValue value={sum} {...money} /> },
                { label: "Sales Tax 8%", value: <LiveValue value={tax} {...money} /> },
                { label: "Total", value: <LiveValue value={total} {...money} />, strong: true },
              ]}
            />
          </FormSection>
          <FormSection title="Delivery" description="Where it goes, and by when.">
            <FormRow>
              <Field label="Deliver To" name="place" required>
                <Select
                  defaultValue="albany"
                  items={[
                    { value: "new-york", label: "New York Office" },
                    { value: "albany", label: "Albany Branch" },
                  ]}
                />
              </Field>
              <Field
                label="Needed By"
                name="date"
                required
                messages={{ valueMissing: "Choose a day." }}
              >
                <DatePicker min={new Date()} />
              </Field>
            </FormRow>
            <RadioGroup
              label="If Something Is Missing"
              name="missing"
              defaultValue="split"
              options={[
                { value: "split", label: "Send what is ready, and the rest later" },
                { value: "wait", label: "Wait until everything is ready" },
              ]}
            />
            <Checkbox name="call" label="Call the branch before the delivery" />
          </FormSection>
          <FormSection title="Offer and Notes" description="For the person who has to agree.">
            <FileUpload
              aria-label="Offer"
              accept=".pdf,image/*"
              hint="The supplier's offer as a PDF or a photo, up to 10 MB"
              maxSize={10_000_000}
            />
            <Field label="Note" name="note" optional>
              <TextArea rows={3} />
            </Field>
          </FormSection>
        </FormLayout>
      </Form>
    </Page>
  );
}
