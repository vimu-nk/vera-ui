import { Link } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Link href="/components/link">Archive Report</Link>
      <Link href="/components/link">Archived Reports</Link>
    </div>
  );
}
