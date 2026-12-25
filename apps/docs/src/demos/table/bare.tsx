import {
  Container,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@vera-ui/react";

export default function Example() {
  return (
    <Container title="Opening Hours" padding="none">
      <Table label="Opening Hours" hideLabel framed={false}>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Day</TableHeaderCell>
            <TableHeaderCell>Counter</TableHeaderCell>
            <TableHeaderCell>Phone</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableHeaderCell scope="row">Monday to Friday</TableHeaderCell>
            <TableCell>9:00 AM to 5:30 PM</TableCell>
            <TableCell>8:00 AM to 8:00 PM</TableCell>
          </TableRow>
          <TableRow>
            <TableHeaderCell scope="row">Saturday</TableHeaderCell>
            <TableCell>10:00 AM to 2:00 PM</TableCell>
            <TableCell>Closed</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Container>
  );
}
