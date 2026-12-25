import { KeyFigure, KeyFigureRow, Meter, Sparkline, TargetBar } from "@vera-ui/react";

export default function Example() {
  return (
    <KeyFigureRow label="This Month at a Glance">
      <KeyFigure
        label="Net Pay"
        value={468_000}
        type="currency"
        compact
        trend={{ change: -0.008, goodWhen: "neutral", comparison: "on October" }}
      >
        <Sparkline
          label="Net Pay Over 11 Months"
          values={[412, 418, 431, 428, 436, 452, 449, 455, 461, 472, 468]}
          shape="area"
        />
      </KeyFigure>
      <KeyFigure label="Timesheets Approved" value={182} note="of 240">
        <Meter value={182} max={240} label="Timesheets Approved" hideLabel />
      </KeyFigure>
      <KeyFigure label="Overtime Cost" value={28_400} type="currency" compact>
        <TargetBar
          label="Overtime Cost"
          value={28_400}
          target={32_000}
          goal="limit"
          format={{ type: "currency", compact: true }}
          hideLabel
        />
      </KeyFigure>
    </KeyFigureRow>
  );
}
