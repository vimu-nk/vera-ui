import { DownloadSimple, PencilSimple, Printer } from "@phosphor-icons/react";
import {
  Avatar,
  Breadcrumbs,
  Container,
  Lozenge,
  Page,
  PageHeader,
  SkeletonText,
  TabNavigation,
} from "@vera-ui/react";
import { faces } from "../pictures";

export default function Example() {
  return (
    <Page
      header={
        <PageHeader
          breadcrumbs={
            <Breadcrumbs
              items={[{ label: "Employees", href: "/people" }, { label: "Scott Foster" }]}
            />
          }
          title="Scott Foster"
          status={<Lozenge tone="success">Active</Lozenge>}
          media={<Avatar name="Scott Foster" image={faces.scott} size="xl" decorative />}
          action={{ id: "edit", label: "Edit Employee", icon: PencilSimple }}
          actions={[
            { id: "print", label: "Print", icon: Printer },
            { id: "download", label: "Download", icon: DownloadSimple },
            { id: "end", label: "End Employment", tone: "danger", menuOnly: true },
          ]}
          facts={[
            { label: "Job Title", value: "Driver" },
            { label: "Department", value: "Transport" },
            { label: "Start Date", value: "March 4, 2019" },
          ]}
          tabs={
            <TabNavigation
              aria-label="Employee Pages"
              current="profile"
              items={[
                { id: "profile", label: "Profile", href: "/profile" },
                { id: "pay", label: "Pay", href: "/pay" },
                { id: "leave", label: "Leave", href: "/leave", count: 2 },
              ]}
            />
          }
        />
      }
    >
      {["Address", "Emergency Contact", "Bank Account", "Documents"].map((title) => (
        <Container key={title} title={title}>
          <SkeletonText lines={5} />
        </Container>
      ))}
    </Page>
  );
}
