import { InlineEdit } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [name, setName] = useState("Diana Holt");
  const [phone, setPhone] = useState("");
  return (
    <div className="grid w-72 gap-4">
      <div className="type-heading-04">
        <InlineEdit
          label="Name"
          value={name}
          onSave={setName}
          validate={(value) => (value ? null : "Enter a name.")}
        />
      </div>
      <InlineEdit label="Phone" value={phone} onSave={setPhone} placeholder="Add a Phone Number" />
    </div>
  );
}
