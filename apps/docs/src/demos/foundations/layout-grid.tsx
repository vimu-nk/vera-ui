import { GridItem, KeyFigure, LayoutGrid } from "@vera-ui/react";

export default function Example() {
  return (
    <LayoutGrid>
      <GridItem span="quarter">
        <KeyFigure label="Employees" value={212} />
      </GridItem>
      <GridItem span="quarter">
        <KeyFigure label="On Leave" value={9} />
      </GridItem>
      <GridItem span="quarter">
        <KeyFigure label="Vans on the Road" value={14} />
      </GridItem>
      <GridItem span="quarter">
        <KeyFigure label="Open Invoices" value={37} />
      </GridItem>
    </LayoutGrid>
  );
}
