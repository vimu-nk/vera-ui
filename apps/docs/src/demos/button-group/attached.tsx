import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { Button, ButtonGroup, IconButton } from "@vera-ui/react";
import { useState } from "react";

const DAY = 24 * 60 * 60 * 1000;
const format = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  day: "numeric",
  month: "short",
});

export default function Example() {
  const [day, setDay] = useState(Date.UTC(2026, 11, 23));
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ButtonGroup attached aria-label="Change the Day">
        <IconButton
          icon={CaretLeft}
          label="Day Before"
          variant="secondary"
          onClick={() => setDay(day - DAY)}
        />
        <Button variant="secondary" onClick={() => setDay(Date.UTC(2026, 11, 23))}>
          Today
        </Button>
        <IconButton
          icon={CaretRight}
          label="Day After"
          variant="secondary"
          onClick={() => setDay(day + DAY)}
        />
      </ButtonGroup>
      <span aria-live="polite" className="type-body-01 tabular-nums">
        {format.format(day)}
      </span>
    </div>
  );
}
