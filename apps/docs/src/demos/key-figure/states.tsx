import { KeyFigure, KeyFigureRow } from "@vera-ui/react";

export default function Example() {
  return (
    <KeyFigureRow label="Four Different Things">
      <KeyFigure label="Accidents This Year" value={0} note="A real zero" />
      <KeyFigure label="Exam Average" value={null} emptyText="Scores open on January 4" />
      <KeyFigure label="Open Invoices" state="error" onRetry={() => {}} />
      <KeyFigure label="Vehicles in a Bay" state="loading" />
    </KeyFigureRow>
  );
}
