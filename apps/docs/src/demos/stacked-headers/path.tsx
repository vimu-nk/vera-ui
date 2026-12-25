import { StackedHeaders, StackedSection } from "@vera-ui/react";

const handbook = {
  Pay: ["When You Are Paid", "Overtime"],
  "Time Off": ["Vacation", "Sick Leave"],
};
const WORDS =
  "You are paid on the last working day of the month. If that day is a holiday, the money arrives the day before. Tell your manager as early as you can when something looks wrong, and keep the pay stub. We review this once a year, in March, together with each department.";

export default function Example() {
  return (
    <div className="overflow-clip rounded-box border border-box-border bg-box-background">
      <StackedHeaders
        label="Staff Handbook"
        mode="path"
        maxHeight="18rem"
        progress
        headingLevel={4}
      >
        {Object.entries(handbook).map(([chapter, parts]) => (
          <StackedSection key={chapter} title={chapter}>
            {parts.map((part) => (
              <StackedSection key={part} title={part} className="px-4 py-3 type-body-01">
                {WORDS}
              </StackedSection>
            ))}
          </StackedSection>
        ))}
      </StackedHeaders>
    </div>
  );
}
