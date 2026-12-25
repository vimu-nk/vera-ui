import {
  FormattedValue,
  Table,
  TableBody,
  TableCell,
  TableFoot,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@vera-ui/react";

const costs = [
  ["Rent", 42000],
  ["Energy", 11650],
  ["Insurance", 6200],
] as const;
const Dollars = ({ value }: { value: number }) => <FormattedValue type="currency" value={value} />;

export default function Example() {
  return (
    <Table label="Costs of the Albany Depot, 2026">
      <TableHead>
        <TableRow>
          <TableHeaderCell>What</TableHeaderCell>
          <TableHeaderCell align="end">Amount</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {costs.map(([what, amount]) => (
          <TableRow key={what}>
            <TableHeaderCell scope="row">{what}</TableHeaderCell>
            <TableCell align="end">
              <Dollars value={amount} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFoot>
        <TableRow>
          <TableHeaderCell scope="row">Total</TableHeaderCell>
          <TableCell align="end">
            <Dollars value={59850} />
          </TableCell>
        </TableRow>
      </TableFoot>
    </Table>
  );
}
