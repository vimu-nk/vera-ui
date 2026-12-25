import { Plus } from "@phosphor-icons/react";
import {
  Avatar,
  Button,
  Container,
  Dialog,
  DialogContent,
  DialogTrigger,
  Field,
  Form,
  Icon,
  InlineEdit,
  ItemList,
  Lozenge,
  TextInput,
} from "@vera-ui/react";
import { useRef, useState } from "react";

const first = [
  { id: 1, name: "Diana Holt", job: "Driver" },
  { id: 2, name: "Kevin Mason", job: "Mechanic" },
];

export default function Example() {
  const [people, setPeople] = useState(first);
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState(0);
  const name = useRef<HTMLInputElement>(null);
  return (
    <Container
      title="Employees"
      padding="none"
      className="mx-auto max-w-xl"
      actions={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button size="sm" startIcon={<Icon icon={Plus} />} />}>
            Add Employee
          </DialogTrigger>
          <DialogContent size="sm" title="Add Employee">
            <Form
              className="grid gap-4"
              errorSummary={false}
              onSubmit={(event) => {
                event.preventDefault();
                const id = people.length + 1;
                setPeople([...people, { id, name: name.current?.value ?? "", job: "New" }]);
                setAdded(id);
                setOpen(false);
              }}
            >
              <Field label="Full Name">
                <TextInput ref={name} required />
              </Field>
              <Button type="submit" className="justify-self-end">
                Add Employee
              </Button>
            </Form>
          </DialogContent>
        </Dialog>
      }
    >
      <ItemList
        label="Employees"
        items={people.map((person) => ({
          id: `${person.id}`,
          title: (
            <InlineEdit
              label="Name"
              value={person.name}
              onSave={(value) =>
                setPeople(people.map((each) => (each === person ? { ...each, name: value } : each)))
              }
            />
          ),
          description: person.job,
          start: <Avatar name={person.name} decorative />,
          end: person.id === added && <Lozenge tone="success">Just Added</Lozenge>,
        }))}
      />
    </Container>
  );
}
