import { Button, ChangeList, Container, SectionMessage, Switch, useToast } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const toast = useToast();
  const [saved, setSaved] = useState(false);
  const [on, setOn] = useState(true);
  const changed = on !== saved;
  return (
    <Container
      title="Line Managers"
      description="38 people have this role."
      className="w-[30rem] max-w-full"
      footer={
        <Button
          disabled={!changed}
          onClick={() => {
            const before = saved;
            setSaved(on);
            toast.show({
              title: "Role Saved",
              action: {
                label: "Undo",
                onClick: () => {
                  setSaved(before);
                  setOn(before);
                },
              },
            });
          }}
        >
          Save Role
        </Button>
      }
    >
      <div className="grid gap-4">
        <Switch
          label="Can See Salaries"
          description="Only of the people in their own team."
          checked={on}
          onCheckedChange={setOn}
        />
        {changed && (
          <SectionMessage
            tone="warning"
            title={`This Changes What 38 People Can ${on ? "See" : "No Longer See"}`}
          >
            <ChangeList
              changes={[
                {
                  label: "Can See Salaries",
                  before: saved ? "Yes" : "No",
                  after: on ? "Yes" : "No",
                },
              ]}
            />
          </SectionMessage>
        )}
      </div>
    </Container>
  );
}
