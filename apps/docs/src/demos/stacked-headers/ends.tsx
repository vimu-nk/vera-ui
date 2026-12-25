import { ItemList, StackedHeaders, StackedSection } from "@vera-ui/react";

const order = {
  Customer: ["Lansdowne Traders", "42 Baltimore Road, New York", "Credit limit $20,000"],
  Items: ["12 office chairs", "4 standing desks", "20 desk lamps", "2 filing cabinets"],
  Delivery: ["Bay 4, Albany Warehouse", "Driver: Diana Holt", "Leaves at 6:30 AM"],
  Payment: ["Total $4,860", "Paid $2,000", "Due on January 7, 2027"],
};

export default function Example() {
  return (
    <div className="overflow-clip rounded-box border border-box-border bg-box-background">
      <StackedHeaders label="Order 4471" mode="ends" maxHeight="20rem" headingLevel={4}>
        {Object.entries(order).map(([part, lines]) => (
          <StackedSection key={part} title={part}>
            <ItemList label={part} items={lines.map((line) => ({ id: line, title: line }))} />
          </StackedSection>
        ))}
      </StackedHeaders>
    </div>
  );
}
