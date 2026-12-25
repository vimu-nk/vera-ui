import { Button, Link } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button>Archive Report</Button>
      <Link href="/components/link" variant="standalone">
        Archived Reports
      </Link>
    </div>
  );
}
