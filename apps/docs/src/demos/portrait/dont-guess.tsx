import { Person, Portrait } from "@vera-ui/react";

export default function Example() {
  return (
    <Person
      name="Casey Flynn"
      image={<Portrait look={{ hair: "long", hairColor: "blond", skin: "porcelain" }} />}
    />
  );
}
