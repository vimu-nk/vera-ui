import { Avatar, Link, PreviewCard } from "@vera-ui/react";

export default function Example() {
  return (
    <p className="type-body-01">
      Signed off by{" "}
      <PreviewCard
        content={
          <div className="flex items-center gap-3">
            <Avatar name="Arthur Reed" />
            <div>
              <p className="type-heading-compact-01">Arthur Reed</p>
              <p className="type-helper-01 text-text-secondary">
                Payroll, New York. Back on January 4.
              </p>
            </div>
          </div>
        }
      >
        <Link href="#when-to-use-it">Arthur Reed</Link>
      </PreviewCard>{" "}
      on Tuesday.
    </p>
  );
}
