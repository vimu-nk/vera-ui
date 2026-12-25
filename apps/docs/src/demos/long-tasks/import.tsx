import { Button, ButtonGroup, Container, ProgressBar } from "@vera-ui/react";
import { useEffect, useState } from "react";

const TOTAL = 2400;

export default function Example() {
  const [rows, setRows] = useState<number | null>(null);
  const running = rows !== null && rows < TOTAL;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setRows((now) => Math.min(TOTAL, (now ?? 0) + 150)), 400);
    return () => clearInterval(timer);
  }, [running]);
  return (
    <Container title="Employees" className="mx-auto max-w-xl">
      <div className="grid justify-items-start gap-4">
        <p className="type-body-01">
          {rows === TOTAL
            ? "2,388 new employees are in the list. 12 rows have no start date."
            : "212 people work here. Bring in the others from a spreadsheet."}
        </p>
        {rows === TOTAL ? (
          <ButtonGroup>
            <Button size="sm">Fix the 12 Rows</Button>
            <Button size="sm" variant="secondary" onClick={() => setRows(null)}>
              Start Over
            </Button>
          </ButtonGroup>
        ) : (
          <Button size="sm" loading={running} onClick={() => setRows(0)}>
            {running ? "Importing" : "Import Employees"}
          </Button>
        )}
        {rows !== null && (
          <ProgressBar
            className="w-full"
            label="Import Employees"
            value={rows}
            max={TOTAL}
            description={
              running
                ? `${rows.toLocaleString("en-US")} of 2,400 rows. You can close this page.`
                : "Finished, except 12 rows"
            }
          />
        )}
      </div>
    </Container>
  );
}
