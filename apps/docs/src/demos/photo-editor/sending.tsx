import { PhotoEditor } from "@vera-ui/react";
import { useState } from "react";

/** Stands for your server: the first try fails, the second works. */
const send = (works: boolean) =>
  new Promise<void>((done, fail) => setTimeout(() => (works ? done() : fail(new Error())), 1200));

export default function Example() {
  const [tries, setTries] = useState(0);
  return (
    <PhotoEditor
      name="Arthur Reed"
      onSave={(photo) => {
        setTries(tries + 1);
        return photo.size > 0 && send(tries > 0);
      }}
    />
  );
}
