import {
  Bank,
  Books,
  Calendar,
  ChartBar,
  ChartLineUp,
  ClipboardText,
  DownloadSimple,
  Exam,
  Gear,
  GraduationCap,
  House,
  Invoice,
  Money,
  Plus,
  Receipt,
  Student,
  Timer,
  Truck,
  UsersThree,
  Wrench,
} from "@phosphor-icons/react";
import { Button, Icon } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import {
  AppShell,
  Cell,
  KeyFigures,
  Lozenge,
  Meter,
  PageHeader,
  Row,
  SectionMessage,
  Status,
  TableCard,
} from "./shell";

const meta = preview.meta({
  title: "Examples/Sample Screens",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
  args: { segmentedMeters: false },
  argTypes: {
    segmentedMeters: {
      control: "boolean",
      description: "Meters are solid by default; segmented is opt-in.",
    },
  },
});

type Args = { segmentedMeters?: boolean };

const Export = (
  <Button variant="secondary" startIcon={<Icon icon={DownloadSimple} />}>
    Export
  </Button>
);

export const PeopleAndPayroll = meta.story({
  name: "People and Payroll",
  render: ({ segmentedMeters }: Args) => (
    <AppShell
      product="People"
      workspace="Head Office"
      crumbs={["Payroll", "2026", "December Run"]}
      nav={[
        { label: "Overview", icon: House },
        { label: "Employees", icon: UsersThree, count: 1240 },
        { label: "Payroll", icon: Money, active: true },
        { label: "Time Off", icon: Calendar, count: 12 },
        { label: "Performance", icon: ChartLineUp },
        { label: "Settings", icon: Gear },
      ]}
      reports={[
        { label: "Headcount", icon: ChartBar },
        { label: "Payroll Costs", icon: Receipt },
      ]}
    >
      <PageHeader
        title="December Payroll Run"
        meta="Pay date December 28 · last updated 2:02 PM · sample data"
        actions={
          <>
            {Export}
            <Button>Approve Run</Button>
          </>
        }
      />
      <SectionMessage
        tone="warning"
        title="12 Timesheets Need Approval"
        action={
          <Button variant="secondary" size="sm">
            Review Timesheets
          </Button>
        }
      >
        Approve them by Friday, December 25, or those employees will be paid without overtime.
      </SectionMessage>
      <KeyFigures
        segmented={segmentedMeters}
        items={[
          {
            label: "Employees Ready",
            value: "1,182",
            unit: "of 1,240",
            note: "58 waiting on approvals",
            meter: { value: 1182 / 1240 },
          },
          { label: "Gross Pay", value: "3.49", unit: "M USD", note: "2.1% more than November" },
          {
            label: "Overtime Hours",
            value: "3,420",
            unit: "h",
            note: "Budget 4,000 h · 580 h left",
            meter: { value: 3420 / 4000, tone: "warning" },
          },
          { label: "On Hold", value: "6", unit: "employees", note: "Missing bank details" },
        ]}
      />
      <TableCard
        title="Employees in This Run"
        count={1240}
        filters={["All", "Needs Review 12", "On Hold 6"]}
        columns={[
          { label: "Employee" },
          { label: "Department" },
          { label: "Grade" },
          { label: "Net Pay", align: "right" },
          { label: "Status" },
        ]}
      >
        <Row>
          <Cell sub="EMP-00412">Nicole Parker</Cell>
          <Cell>Finance</Cell>
          <Cell>
            <Lozenge tone="blue">Manager</Lozenge>
          </Cell>
          <Cell align="right">4,125.00</Cell>
          <Cell>
            <Status kind="success">Approved</Status>
          </Cell>
        </Row>
        <Row selected>
          <Cell sub="EMP-00987">Kevin Jamieson</Cell>
          <Cell>Operations</Cell>
          <Cell>
            <Lozenge tone="gray">Associate</Lozenge>
          </Cell>
          <Cell align="right">962.40</Cell>
          <Cell>
            <Status kind="warning">Needs Review</Status>
          </Cell>
        </Row>
        <Row>
          <Cell sub="EMP-01120">Frances Richards</Cell>
          <Cell>Engineering</Cell>
          <Cell>
            <Lozenge tone="purple">Senior</Lozenge>
          </Cell>
          <Cell align="right">2,889.00</Cell>
          <Cell>
            <Status kind="success">Approved</Status>
          </Cell>
        </Row>
        <Row>
          <Cell sub="EMP-01203">Timothy Shaw</Cell>
          <Cell>Sales</Cell>
          <Cell>
            <Lozenge tone="gray">Associate</Lozenge>
          </Cell>
          <Cell align="right">—</Cell>
          <Cell>
            <Status kind="danger">On Hold</Status>
          </Cell>
        </Row>
      </TableCard>
    </AppShell>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "December Payroll Run" })).toBeVisible();
  },
});

export const Finance = meta.story({
  render: ({ segmentedMeters }: Args) => (
    <AppShell
      product="Finance"
      workspace="Group Accounts"
      crumbs={["Finance", "Payables", "Q4 Overview"]}
      nav={[
        { label: "Overview", icon: House },
        { label: "Invoices", icon: Invoice, count: 18, active: true },
        { label: "Budgets", icon: Bank },
        { label: "Expenses", icon: Receipt, count: 7 },
        { label: "Settings", icon: Gear },
      ]}
      reports={[
        { label: "Budget vs Actual", icon: ChartBar },
        { label: "Cash Flow", icon: ChartLineUp },
      ]}
    >
      <PageHeader
        title="Q4 Overview"
        meta="October 1 to December 31, 2026 · amounts in USD · sample data"
        actions={
          <>
            {Export}
            <Button startIcon={<Icon icon={Plus} weight="bold" />}>New Invoice</Button>
          </>
        }
      />
      <KeyFigures
        segmented={segmentedMeters}
        items={[
          {
            label: "Budget Used",
            value: "71",
            unit: "%",
            note: "$284m of 400M · on track",
            meter: { value: 0.71 },
          },
          {
            label: "Revenue",
            value: "412.8",
            unit: "M",
            note: "Target 450M · 92% reached",
            meter: { value: 0.92, tone: "success" },
          },
          {
            label: "Overdue Invoices",
            value: "18",
            unit: "invoices",
            note: "$9.4m · oldest 41 days",
            meter: { value: 0.36, tone: "danger" },
          },
          { label: "Cash Runway", value: "46", unit: "days", note: "Policy minimum 30 days" },
        ]}
      />
      <TableCard
        title="Invoices to Pay"
        count={64}
        filters={["All", "Overdue 18", "Due This Week 9"]}
        columns={[
          { label: "Invoice" },
          { label: "Supplier" },
          { label: "Category" },
          { label: "Due" },
          { label: "Amount", align: "right" },
          { label: "Status" },
        ]}
      >
        <Row>
          <Cell>INV-2026-0418</Cell>
          <Cell>Albion Office Supplies</Cell>
          <Cell>
            <Lozenge tone="teal">Operations</Lozenge>
          </Cell>
          <Cell>Nov 12</Cell>
          <Cell align="right">1,240,000.00</Cell>
          <Cell>
            <Status kind="danger">Overdue 41 Days</Status>
          </Cell>
        </Row>
        <Row>
          <Cell>INV-2026-0533</Cell>
          <Cell>Lansdowne Cloud Services</Cell>
          <Cell>
            <Lozenge tone="purple">Software</Lozenge>
          </Cell>
          <Cell>Dec 24</Cell>
          <Cell align="right">865,300.00</Cell>
          <Cell>
            <Status kind="warning">Due Tomorrow</Status>
          </Cell>
        </Row>
        <Row>
          <Cell>INV-2026-0541</Cell>
          <Cell>Albany Facilities</Cell>
          <Cell>
            <Lozenge tone="orange">Facilities</Lozenge>
          </Cell>
          <Cell>Jan 2</Cell>
          <Cell align="right">312,750.00</Cell>
          <Cell>
            <Status kind="neutral">Scheduled</Status>
          </Cell>
        </Row>
        <Row>
          <Cell>INV-2026-0502</Cell>
          <Cell>Compass Travel</Cell>
          <Cell>
            <Lozenge tone="magenta">Travel</Lozenge>
          </Cell>
          <Cell>Dec 18</Cell>
          <Cell align="right">96,400.00</Cell>
          <Cell>
            <Status kind="success">Paid</Status>
          </Cell>
        </Row>
      </TableCard>
    </AppShell>
  ),
});

export const ExamResults = meta.story({
  name: "Exam Results",
  render: ({ segmentedMeters }: Args) => (
    <AppShell
      product="Campus"
      workspace="Royal Park School"
      crumbs={["Exams", "Term 3", "Grade 11"]}
      nav={[
        { label: "Overview", icon: House },
        { label: "Students", icon: Student, count: 960 },
        { label: "Classes", icon: Books },
        { label: "Exams", icon: Exam, active: true },
        { label: "Class Schedule", icon: Calendar },
        { label: "Settings", icon: Gear },
      ]}
      reports={[
        { label: "Results by Subject", icon: ChartBar },
        { label: "Attendance", icon: ClipboardText },
      ]}
    >
      <PageHeader
        title="Grade 11 Term Exams"
        meta="Results go to parents on January 8 · sample data"
        actions={
          <>
            {Export}
            <Button>Publish Results</Button>
          </>
        }
      />
      <SectionMessage tone="info" title="118 Papers Still to Grade">
        Math and Science papers for classes 11C and 11D are still with the markers.
      </SectionMessage>
      <KeyFigures
        segmented={segmentedMeters}
        items={[
          {
            label: "Papers Marked",
            value: "842",
            unit: "of 960",
            note: "88% done",
            meter: { value: 842 / 960 },
          },
          { label: "Average Score", value: "68.4", unit: "%", note: "Up 3.1 points on Term 2" },
          {
            label: "Pass Rate",
            value: "91",
            unit: "%",
            note: "Target 90%",
            meter: { value: 0.91, tone: "success" },
          },
          { label: "Absent", value: "23", unit: "students", note: "Resits on January 5" },
        ]}
      />
      <TableCard
        title="Results"
        count={842}
        filters={["All", "Below 40% 31", "Absent 23"]}
        columns={[
          { label: "Student" },
          { label: "Class" },
          { label: "Subject" },
          { label: "Score" },
          { label: "Result" },
        ]}
      >
        <Row>
          <Cell sub="STU-11042">Delia Foster</Cell>
          <Cell>11A</Cell>
          <Cell>
            <Lozenge tone="blue">Math</Lozenge>
          </Cell>
          <Cell>
            <div className="flex w-40 items-center gap-2">
              <Meter value={0.86} label="Score" segmented={segmentedMeters} />
              <span className="w-9 text-right tabular-nums">86%</span>
            </div>
          </Cell>
          <Cell>
            <Status kind="success">Distinction</Status>
          </Cell>
        </Row>
        <Row>
          <Cell sub="STU-11057">Raymond Bennett</Cell>
          <Cell>11B</Cell>
          <Cell>
            <Lozenge tone="green">Science</Lozenge>
          </Cell>
          <Cell>
            <div className="flex w-40 items-center gap-2">
              <Meter value={0.62} label="Score" segmented={segmentedMeters} />
              <span className="w-9 text-right tabular-nums">62%</span>
            </div>
          </Cell>
          <Cell>
            <Status kind="success">Pass</Status>
          </Cell>
        </Row>
        <Row>
          <Cell sub="STU-11090">Alice Whitman</Cell>
          <Cell>11A</Cell>
          <Cell>
            <Lozenge tone="purple">English</Lozenge>
          </Cell>
          <Cell>
            <div className="flex w-40 items-center gap-2">
              <Meter value={0.34} label="Score" tone="danger" segmented={segmentedMeters} />
              <span className="w-9 text-right tabular-nums">34%</span>
            </div>
          </Cell>
          <Cell>
            <Status kind="danger">Below Passing Score</Status>
          </Cell>
        </Row>
        <Row>
          <Cell sub="STU-11103">Steven Goodwin</Cell>
          <Cell>11C</Cell>
          <Cell>
            <Lozenge tone="blue">Math</Lozenge>
          </Cell>
          <Cell>
            <span className="text-text-secondary">Not marked</span>
          </Cell>
          <Cell>
            <Status kind="neutral">Waiting</Status>
          </Cell>
        </Row>
      </TableCard>
    </AppShell>
  ),
});

export const VehicleBays = meta.story({
  name: "Vehicle Bays",
  render: ({ segmentedMeters }: Args) => (
    <AppShell
      product="Fleet"
      workspace="New York Depot"
      crumbs={["Workshop", "New York Depot", "Service Bays"]}
      nav={[
        { label: "Overview", icon: House },
        { label: "Vehicles", icon: Truck, count: 86 },
        { label: "Service Bays", icon: Wrench, active: true },
        { label: "Schedule", icon: Calendar },
        { label: "Technicians", icon: UsersThree },
        { label: "Settings", icon: Gear },
      ]}
      reports={[
        { label: "Turnaround Times", icon: Timer },
        { label: "Training", icon: GraduationCap },
      ]}
    >
      <PageHeader
        title="Service Bays Today"
        meta="Monday, December 21 · shift ends 6:00 PM · sample data"
        actions={
          <>
            {Export}
            <Button startIcon={<Icon icon={Plus} weight="bold" />}>Book a Bay</Button>
          </>
        }
      />
      <KeyFigures
        segmented={segmentedMeters}
        items={[
          {
            label: "Bays in Use",
            value: "9",
            unit: "of 12",
            note: "3 free until 3:30 PM",
            meter: { value: 0.75 },
          },
          {
            label: "Average Turnaround",
            value: "52",
            unit: "min",
            note: "Limit 60 min · 8 min to spare",
            meter: { value: 52 / 60, tone: "warning" },
          },
          { label: "Vehicles Waiting", value: "4", unit: "vehicles", note: "Longest wait 35 min" },
          { label: "Parts on Order", value: "7", unit: "orders", note: "2 arrive today" },
        ]}
      />
      <TableCard
        title="Bays"
        count={12}
        filters={["All", "In Use 9", "Free 3"]}
        columns={[
          { label: "Bay" },
          { label: "Vehicle" },
          { label: "Job" },
          { label: "Technician" },
          { label: "Progress" },
          { label: "Status" },
        ]}
      >
        <Row>
          <Cell>Bay 1</Cell>
          <Cell sub="Van · 84,210 km">LGD-9225</Cell>
          <Cell>
            <Lozenge tone="blue">Full Service</Lozenge>
          </Cell>
          <Cell>Christopher R.</Cell>
          <Cell>
            <div className="w-32">
              <Meter value={0.7} label="Progress" segmented={segmentedMeters} />
            </div>
          </Cell>
          <Cell>
            <Status kind="info">In Progress</Status>
          </Cell>
        </Row>
        <Row>
          <Cell>Bay 2</Cell>
          <Cell sub="Truck · 212,580 km">WPV-2821</Cell>
          <Cell>
            <Lozenge tone="orange">Brakes</Lozenge>
          </Cell>
          <Cell>Isabel P.</Cell>
          <Cell>
            <div className="w-32">
              <Meter value={0.35} label="Progress" tone="warning" segmented={segmentedMeters} />
            </div>
          </Cell>
          <Cell>
            <Status kind="warning">Waiting for Parts</Status>
          </Cell>
        </Row>
        <Row>
          <Cell>Bay 3</Cell>
          <Cell sub="Car · 41,020 km">LSC-5573</Cell>
          <Cell>
            <Lozenge tone="teal">Tires</Lozenge>
          </Cell>
          <Cell>Nadine K.</Cell>
          <Cell>
            <div className="w-32">
              <Meter value={1} label="Progress" tone="success" segmented={segmentedMeters} />
            </div>
          </Cell>
          <Cell>
            <Status kind="success">Ready for Pickup</Status>
          </Cell>
        </Row>
        <Row>
          <Cell>Bay 4</Cell>
          <Cell>
            <span className="text-text-secondary">Empty</span>
          </Cell>
          <Cell>—</Cell>
          <Cell>—</Cell>
          <Cell>—</Cell>
          <Cell>
            <Status kind="neutral">Free Until 3:30 PM</Status>
          </Cell>
        </Row>
      </TableCard>
    </AppShell>
  ),
});
