import { Button, cn } from "@vera-ui/react";

interface ClassSeatsProps {
  title: string;
  taken: number;
  seats: number;
  className?: string;
}

function ClassSeats({ title, taken, seats, className }: ClassSeatsProps) {
  return (
    <section
      className={cn(
        "grid w-72 gap-stack-md rounded-container border border-border-subtle-01 bg-layer-01 p-inset-md",
        className,
      )}
    >
      <div>
        <h3 className="type-heading-02 text-text-primary">{title}</h3>
        <p className="type-body-01 text-text-secondary">
          {seats - taken} of {seats} seats free
        </p>
      </div>
      <div aria-hidden className="grid grid-cols-10 gap-1">
        {Array.from({ length: seats }, (_, seat) => `seat-${seat + 1}`).map((seat, index) => (
          <span
            key={seat}
            className={cn(
              "aspect-square rounded-indicator",
              index < taken ? "bg-chart-categorical-01" : "border border-border-strong-01",
            )}
          />
        ))}
      </div>
      <Button variant="secondary">Add a Student</Button>
    </section>
  );
}

export default function Example() {
  return <ClassSeats title="Biology, Room 204" taken={23} seats={30} />;
}
