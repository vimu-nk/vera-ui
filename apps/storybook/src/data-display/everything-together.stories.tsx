import { Bank, DotsThree, PencilSimple } from "@phosphor-icons/react";
import {
  Accordion,
  AccordionItem,
  ActivityFeed,
  ApprovalTrail,
  AvatarGroup,
  Button,
  ChangeList,
  Container,
  FileList,
  FormatProvider,
  FormattedValue,
  Icon,
  IconButton,
  ImageGallery,
  KeyValueList,
  Link,
  Lozenge,
  Person,
  RelativeTime,
  SensitiveValue,
  ShowMore,
  Timeline,
} from "@vera-ui/react";
import preview from "../../.storybook/preview";
import { ago, ahead, faces, team, vehiclePhotos } from "./data";

const meta = preview.meta({
  title: "Data Display/Everything Together",
  parameters: { layout: "fullscreen" },
});

const nicole = { name: "Nicole Parker", image: faces.nicole };

/** One employee, drawn with the parts in this group. */
export const EmployeeRecord = meta.story({
  render: () => (
    <FormatProvider timeZone="America/New_York">
      <main className="min-h-dvh bg-background px-4 py-6 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <h1>
              <Person
                name="Roger Bennett"
                image={faces.roger}
                description="Driver, Operations"
                presence="online"
                size="lg"
              />
            </h1>
            <div className="flex items-center gap-2">
              <AvatarGroup people={team.slice(2, 6)} label="Followers" />
              <Button variant="secondary" startIcon={<Icon icon={PencilSimple} />}>
                Edit
              </Button>
              <IconButton icon={DotsThree} label="More Actions" />
            </div>
          </header>

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="flex min-w-0 flex-col gap-6">
              <Container title="Details">
                <KeyValueList
                  columns={3}
                  items={[
                    { label: "Employee Number", value: "E-10311", copy: "E-10311" },
                    { label: "Status", value: <Lozenge tone="success">Active</Lozenge> },
                    { label: "Line Manager", value: <Person name="Kevin Mason" size="sm" /> },
                    { label: "Start Date", value: "June 4, 2021" },
                    {
                      label: "Salary",
                      value: (
                        <SensitiveValue
                          label="Salary"
                          value={<FormattedValue value={1420} type="currency" />}
                        />
                      ),
                    },
                    { label: "End Date", value: null },
                    {
                      label: "Distance This Month",
                      value: <FormattedValue value={2840} type="unit" unit="kilometer" />,
                    },
                    {
                      label: "On Time",
                      value: <FormattedValue value={0.964} type="percent" decimals={1} />,
                    },
                    { label: "License Ends", value: <RelativeTime date={ahead(40)} /> },
                  ]}
                />
              </Container>

              <Container title="Onboarding">
                <Timeline
                  orientation="horizontal"
                  precision="day"
                  label="Onboarding"
                  items={[
                    { id: "1", title: "Contract Signed", date: ago(20), due: ago(20) },
                    { id: "2", title: "Medical Check", date: ago(12), due: ago(15) },
                    { id: "3", title: "Safety Course", due: ahead(3) },
                    { id: "4", title: "First Solo Route", due: ahead(10) },
                  ]}
                />
              </Container>

              <Container title="Vehicle Photos" count={vehiclePhotos.length}>
                <ImageGallery images={vehiclePhotos} label="Vehicle Photos" />
              </Container>

              <Container title="Files" count={3} padding="none">
                <FileList
                  className="px-2 py-1"
                  label="Files"
                  files={[
                    {
                      id: "1",
                      name: "Employment-Contract-Roger-Bennett-Signed.pdf",
                      href: "#contract",
                      size: 2_410_000,
                      by: "Alice Whitman",
                      date: ago(20),
                      end: <Lozenge tone="success">Signed</Lozenge>,
                    },
                    {
                      id: "2",
                      name: "Driving License.jpg",
                      href: vehiclePhotos[4]?.src,
                      size: 820_000,
                      by: "Roger Bennett",
                      date: ago(19),
                    },
                    {
                      id: "3",
                      name: "Overtime December.xlsx",
                      href: "#overtime",
                      size: 48_200,
                      by: "Diana Foster",
                      date: ago(1),
                    },
                  ]}
                />
              </Container>

              <Accordion variant="boxed" headingLevel={2}>
                <AccordionItem
                  value="pay"
                  title="Pay and Bank"
                  summary="Monthly, bank transfer"
                  icon={Bank}
                >
                  <KeyValueList
                    columns={2}
                    items={[
                      { label: "Pay Day", value: "25th of each month" },
                      {
                        label: "Bank Account",
                        value: (
                          <SensitiveValue
                            label="Bank Account"
                            value="8800 1234 4471"
                            ending="4471"
                          />
                        ),
                      },
                    ]}
                  />
                </AccordionItem>
                <AccordionItem value="notes" title="Notes" summary="1 note">
                  <ShowMore lines={2}>
                    Roger knows the airport route best and trains new drivers on it. Prefers early
                    shifts, and cannot drive at night until the eye test in January.
                  </ShowMore>
                </AccordionItem>
              </Accordion>
            </div>

            <aside aria-label="Requests and Activity" className="flex min-w-0 flex-col gap-6">
              <Container title="Leave Request" description="Vacation, 5 days from January 4.">
                <ApprovalTrail
                  label="Leave Request Approval"
                  stages={[
                    {
                      id: "1",
                      title: "Line Manager",
                      people: [{ name: "Kevin Mason", decision: "approved", date: ago(2) }],
                    },
                    {
                      id: "2",
                      title: "People Team",
                      since: ago(2),
                      people: [{ name: "Alice Whitman" }],
                    },
                  ]}
                  onRemind={() => new Promise((done) => setTimeout(done, 500))}
                />
              </Container>
              <Container title="Activity">
                <ActivityFeed
                  label="Roger Bennett Activity"
                  lastSeen={ago(0, 2)}
                  automaticSwitch={false}
                  items={[
                    {
                      id: "1",
                      actor: nicole,
                      action: "changed pay details",
                      date: ago(0, 0, 25),
                      children: (
                        <ChangeList
                          changes={[
                            {
                              label: "Base Pay",
                              before: <FormattedValue value={1350} type="currency" />,
                              after: <FormattedValue value={1420} type="currency" />,
                            },
                          ]}
                        />
                      ),
                    },
                    {
                      id: "2",
                      actor: { name: "License check" },
                      automatic: true,
                      action: "passed",
                      date: ago(0, 7),
                    },
                    {
                      id: "3",
                      actor: { name: "Roger Bennett", image: faces.roger },
                      action: "finished",
                      target: <Link href="#course">Safe Loading</Link>,
                      date: ago(1, 4),
                    },
                  ]}
                />
              </Container>
            </aside>
          </div>
        </div>
      </main>
    </FormatProvider>
  ),
});
