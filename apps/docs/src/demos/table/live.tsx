import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "@vera-ui/react";

export default function Example() {
  return (
    <Table label="Delivery Times">
      <TableHead>
        <TableRow>
          <TableHeaderCell>City</TableHeaderCell>
          <TableHeaderCell>Order Before</TableHeaderCell>
          <TableHeaderCell>Arrives</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableHeaderCell scope="row">New York</TableHeaderCell>
          <TableCell>6:00 PM</TableCell>
          <TableCell>The next day</TableCell>
        </TableRow>
        <TableRow>
          <TableHeaderCell scope="row">Albany</TableHeaderCell>
          <TableCell>3:00 PM</TableCell>
          <TableCell>The next day</TableCell>
        </TableRow>
        <TableRow>
          <TableHeaderCell scope="row">Cleveland</TableHeaderCell>
          <TableCell>12:00 PM</TableCell>
          <TableCell>In two days</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
