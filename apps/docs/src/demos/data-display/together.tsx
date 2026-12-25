import {
  ActivityFeed,
  ChangeList,
  Container,
  KeyValueList,
  Person,
  SensitiveValue,
} from "@vera-ui/react";
import { faces } from "../pictures";

const now = Date.UTC(2026, 11, 23, 14, 30);

export default function Example() {
  return (
    <div className="grid gap-4">
      <Person size="lg" name="Nicole Parker" description="Payroll Officer" image={faces.nicole} />
      <Container title="Details">
        <KeyValueList
          columns={3}
          items={[
            { label: "Started", value: "May 3, 2021" },
            {
              label: "Line Manager",
              value: <Person size="sm" name="Tom Beckett" image={faces.tom} />,
            },
            { label: "Salary", value: <SensitiveValue label="Salary" value="$41,200" /> },
          ]}
        />
      </Container>
      <Container title="Activity">
        <ActivityFeed
          label="Nicole Parker Activity"
          headingLevel={4}
          now={now}
          items={[
            {
              id: "1",
              actor: { name: "Grace Oakley", image: faces.grace },
              action: "changed the job",
              date: now - 40 * 60_000,
              children: (
                <ChangeList
                  changes={[
                    { label: "Job Title", before: "Payroll Assistant", after: "Payroll Officer" },
                  ]}
                />
              ),
            },
          ]}
        />
      </Container>
    </div>
  );
}
