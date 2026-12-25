import { Link } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex max-w-96 flex-col gap-4 type-body-01">
      <p>
        Inline, in a sentence: see the <Link href="/components/link">leave policy</Link> first.
      </p>
      <Link href="/components/link" variant="standalone">
        View All 48 Invoices
      </Link>
      <p className="type-helper-01">
        <Link href="/components/link" variant="subtle">
          Privacy
        </Link>
      </p>
    </div>
  );
}
