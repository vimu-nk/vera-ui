import { EnvelopeSimple, PencilSimple, Printer, UserMinus } from "@phosphor-icons/react";
import {
  ActivityFeed,
  Avatar,
  BarChart,
  Breadcrumbs,
  ChartFrame,
  type CommentData,
  CommentThread,
  Container,
  FileList,
  GridItem,
  InlineEdit,
  KeyValueList,
  LayoutGrid,
  LiveValue,
  Lozenge,
  Meter,
  Page,
  PageHeader,
  Person,
  RecordPager,
  RecordPresence,
  SensitiveValue,
  TabNavigation,
  Timeline,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { ago, ahead } from "../data-display/data";
import { people } from "../layout/data";
import { wait } from "../layout/wait";
import type { PageArgs } from "./frame";

const TABS = ["overview", "pay", "documents", "history", "comments"];
const DEPARTMENTS = [
  { value: "finance", label: "Finance" },
  { value: "hr", label: "Human Resources" },
  { value: "sales", label: "Sales" },
];
const name = (value: string) => DEPARTMENTS.find((each) => each.value === value)?.label;

const firstWords: CommentData[] = [
  {
    id: "c1",
    author: people.roger,
    date: ago(2, 3),
    text: "The contract ends on January 13. Should we make it permanent?",
    replies: [
      {
        id: "c2",
        author: people.nicole,
        date: ago(1, 5),
        text: "Yes. I'll prepare it this week.",
        mine: true,
      },
    ],
  },
];

/** One employee: who they are stays in sight, and each tab answers one kind of question. */
export function RecordPage({ go, rest }: PageArgs): ReactElement {
  const tab = rest[1] && TABS.includes(rest[1]) ? rest[1] : "overview";
  const [job, setJob] = useState({ title: "Senior Accountant", department: "finance", phone: "" });
  const [comments, setComments] = useState(firstWords);
  const save = (key: keyof typeof job) => async (value: string) => {
    await wait(400);
    setJob((now) => ({ ...now, [key]: value }));
  };
  const add = (text: string, parentId?: string) => {
    const comment: CommentData = {
      id: `new-${Date.now()}`,
      author: people.nicole,
      date: Date.now(),
      text,
      mine: true,
    };
    setComments((all) =>
      parentId
        ? all.map((each) =>
            each.id === parentId ? { ...each, replies: [...(each.replies ?? []), comment] } : each,
          )
        : [...all, comment],
    );
  };
  const total = comments.reduce((sum, each) => sum + 1 + (each.replies?.length ?? 0), 0);

  return (
    <Page
      header={
        <PageHeader
          title={people.diana.name}
          status={<Lozenge tone="success">Active</Lozenge>}
          media={<Avatar {...people.diana} size="xl" decorative />}
          breadcrumbs={
            <Breadcrumbs
              items={[
                { label: "Home", href: "home" },
                { label: "Employees", href: "employees" },
                { label: people.diana.name },
              ]}
            />
          }
          pager={
            <div className="flex items-center gap-3">
              <RecordPresence
                people={[
                  {
                    id: "roger",
                    ...people.roger,
                    doing: "editing",
                    part: "Documents",
                    since: ago(0, 0, 4),
                  },
                ]}
              />
              <RecordPager
                noun="Employee"
                position={14}
                total={86}
                onPrevious={() => go("employees")}
                onNext={() => go("employees")}
              />
            </div>
          }
          facts={[
            { label: "Job Title", value: <LiveValue value={job.title} /> },
            { label: "Department", value: <LiveValue value={name(job.department)} /> },
            { label: "Manager", value: <Person {...people.nicole} size="sm" /> },
            { label: "Started", value: "January 14, 2023" },
          ]}
          action={{ id: "message", label: "Send a Message", icon: EnvelopeSimple }}
          actions={[
            { id: "edit", label: "Edit", icon: PencilSimple },
            { id: "print", label: "Print", icon: Printer, menuOnly: true },
            { id: "end", label: "End Employment", icon: UserMinus, tone: "danger", menuOnly: true },
          ]}
          tabs={
            <TabNavigation
              aria-label="About Diana Foster"
              current={tab}
              items={[
                { id: "overview", label: "Overview", href: "employees/diana" },
                { id: "pay", label: "Pay and Leave", href: "employees/diana/pay" },
                {
                  id: "documents",
                  label: "Documents",
                  count: 4,
                  href: "employees/diana/documents",
                },
                { id: "history", label: "History", href: "employees/diana/history" },
                {
                  id: "comments",
                  label: "Comments",
                  count: total,
                  href: "employees/diana/comments",
                },
              ]}
            />
          }
        />
      }
    >
      {tab === "overview" && (
        <LayoutGrid>
          <GridItem span="two-thirds">
            <Container title="Work">
              <KeyValueList
                columns={2}
                items={[
                  {
                    label: "Job Title",
                    value: (
                      <InlineEdit
                        label="Job Title"
                        value={job.title}
                        onSave={save("title")}
                        validate={(value) => (value ? null : "Enter a job title.")}
                      />
                    ),
                  },
                  {
                    label: "Department",
                    value: (
                      <InlineEdit
                        label="Department"
                        value={job.department}
                        onSave={save("department")}
                        display={name}
                        options={DEPARTMENTS}
                      />
                    ),
                  },
                  { label: "Employee Number", value: "EMP-0418", copy: "EMP-0418" },
                  { label: "Office", value: "New York" },
                  { label: "Email", value: "diana@example.com", copy: "diana@example.com" },
                  {
                    label: "Phone",
                    value: (
                      <InlineEdit
                        label="Phone"
                        value={job.phone}
                        onSave={save("phone")}
                        placeholder="Add a Phone Number"
                      />
                    ),
                  },
                ]}
              />
            </Container>
          </GridItem>
          <GridItem span="third">
            <Container title="What Comes Next">
              <Timeline
                label="What Comes Next"
                precision="day"
                showNow={false}
                items={[
                  { id: "review", title: "Yearly Review", status: "planned", date: ahead(6) },
                  { id: "contract", title: "Contract Ends", status: "planned", date: ahead(21) },
                  {
                    id: "leave",
                    title: "Vacation, 5 Days",
                    status: "planned",
                    date: ahead(47),
                  },
                ]}
              />
            </Container>
          </GridItem>
        </LayoutGrid>
      )}
      {tab === "pay" && (
        <LayoutGrid>
          <GridItem span="third">
            <Container title="Pay">
              <KeyValueList
                items={[
                  {
                    label: "Base Pay",
                    value: <SensitiveValue label="Base Pay" value="$1,850" />,
                  },
                  {
                    label: "Bank Account",
                    value: (
                      <SensitiveValue label="Bank Account" value="8001 2245 4471" ending="4471" />
                    ),
                  },
                  { label: "Paid On", value: "The 25th of each month" },
                ]}
              />
            </Container>
          </GridItem>
          <GridItem span="third">
            <Container title="Leave Left This Year">
              <div className="flex flex-col gap-5">
                <Meter label="Annual" value={9} max={14} valueText="9 of 14 days" />
                <Meter label="Casual" value={2} max={7} valueText="2 of 7 days" />
                <Meter label="Sick" value={6} max={7} valueText="6 of 7 days" />
                <Meter label="Study" value={3} max={3} valueText="3 of 3 days" />
              </div>
            </Container>
          </GridItem>
          <GridItem span="third">
            <ChartFrame title="Extra Hours">
              <BarChart
                label="Extra Hours"
                x="month"
                data={["2026-08", "2026-09", "2026-10", "2026-11", "2026-12"].map((month, i) => ({
                  month,
                  hours: [6, 11, 4, 9, 14][i],
                }))}
                series={[{ key: "hours", name: "Hours" }]}
                height={118}
              />
            </ChartFrame>
          </GridItem>
        </LayoutGrid>
      )}
      {tab === "documents" && (
        <Container title="Documents" padding="none">
          <FileList
            label="Documents"
            downloadable
            files={[
              {
                id: "1",
                name: "Employment Contract.pdf",
                size: 284_000,
                date: ago(1074),
                by: "Roger Bennett",
              },
              {
                id: "2",
                name: "Degree Certificate.pdf",
                size: 1_240_000,
                date: ago(1080),
                by: "Diana Foster",
              },
              {
                id: "3",
                name: "Yearly Review 2025.docx",
                size: 96_000,
                date: ago(352),
                by: "Nicole Parker",
              },
              {
                id: "4",
                name: "Bank Letter.pdf",
                size: 152_000,
                date: ago(41),
                by: "Diana Foster",
              },
            ]}
          />
        </Container>
      )}
      {tab === "history" && (
        <Container title="History">
          <ActivityFeed
            label="History"
            items={[
              {
                id: "h1",
                actor: people.roger,
                action: "asked about the contract",
                date: ago(2, 3),
              },
              {
                id: "h2",
                actor: people.diana,
                action: "added",
                target: "Bank Letter.pdf",
                date: ago(41),
              },
              {
                id: "h3",
                actor: { name: "Payroll" },
                automatic: true,
                action: "raised base pay for the new year",
                date: ago(356),
              },
              {
                id: "h4",
                actor: people.nicole,
                action: "changed the job title to",
                target: "Senior Accountant",
                date: ago(357),
              },
            ]}
          />
        </Container>
      )}
      {tab === "comments" && (
        <div className="max-w-3xl">
          <CommentThread label="Comments" comments={comments} me={people.nicole} onAdd={add} />
        </div>
      )}
    </Page>
  );
}
