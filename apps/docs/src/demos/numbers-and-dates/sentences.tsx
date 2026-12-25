import {
  Field,
  FormatProvider,
  FormattedValue,
  NumberInput,
  SegmentedControl,
} from "@vera-ui/react";
import { useState } from "react";

const DUE = { "en-US": "January 4, 2027", "en-GB": "4 January 2027" } as const;

export default function Example() {
  const [count, setCount] = useState<number | null>(1);
  const [locale, setLocale] = useState<keyof typeof DUE>("en-US");
  const invoices = count ?? 0;
  return (
    <div className="grid w-md max-w-full gap-5">
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Late Invoices" className="w-36">
          <NumberInput min={0} max={99} value={count} onValueChange={setCount} />
        </Field>
        <SegmentedControl
          aria-label="Reader"
          value={locale}
          onValueChange={(next) => setLocale(next as keyof typeof DUE)}
          options={[
            { value: "en-US", label: "New York" },
            { value: "en-GB", label: "London" },
          ]}
        />
      </div>
      <FormatProvider locale={locale}>
        <p className="m-0 min-h-14 type-body-02 text-text-primary" aria-live="polite">
          {invoices === 0
            ? "No invoices are"
            : invoices === 1
              ? "1 invoice is"
              : `${invoices} invoices are`}
          {" late"}
          {invoices > 0 && (
            <>
              {", for "}
              <FormattedValue value={invoices * 1501.5} type="currency" />
              {`. ${invoices === 1 ? "It" : "The first one"} was due on ${DUE[locale]}`}
            </>
          )}
          .
        </p>
      </FormatProvider>
    </div>
  );
}
