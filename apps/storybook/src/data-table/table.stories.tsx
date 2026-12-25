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
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Data Table/Table",
  component: Table,
  parameters: { layout: "padded" },
  args: { label: "Term Fees by Grade" },
});

const fees = [
  ["Grades 1 to 5", 420, 65],
  ["Grades 6 to 9", 480, 72],
  ["Grades 10 and 11", 555, 98],
  ["Grades 12 and 13", 610, 114],
] as const;
const dollars = (value: number) => <FormattedValue type="currency" value={value} />;

/** For a few fixed facts. Nothing to sort or search, so nothing in the way. */
export const Default = meta.story({
  render: (args) => (
    <Table {...args} className="max-w-xl">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Grade</TableHeaderCell>
          <TableHeaderCell align="end">Tuition</TableHeaderCell>
          <TableHeaderCell align="end">Exams</TableHeaderCell>
          <TableHeaderCell align="end">Total</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {fees.map(([grade, tuition, exams]) => (
          <TableRow key={grade}>
            <TableHeaderCell scope="row">{grade}</TableHeaderCell>
            <TableCell align="end">{dollars(tuition)}</TableCell>
            <TableCell align="end">{dollars(exams)}</TableCell>
            <TableCell align="end">{dollars(tuition + exams)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFoot>
        <TableRow>
          <TableHeaderCell scope="row">Average</TableHeaderCell>
          <TableCell align="end">{dollars(516.25)}</TableCell>
          <TableCell align="end">{dollars(87.25)}</TableCell>
          <TableCell align="end">{dollars(603.5)}</TableCell>
        </TableRow>
      </TableFoot>
    </Table>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("table", { name: "Term Fees by Grade" })).toBeVisible();
  },
});
