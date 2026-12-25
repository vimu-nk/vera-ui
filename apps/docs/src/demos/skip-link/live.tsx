import { Button } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [shown, setShown] = useState(false);
  return (
    <div className="grid justify-items-center gap-4">
      <Button
        variant="secondary"
        onClick={() => {
          document.querySelector<HTMLElement>("a[href='#main']")?.focus();
          setShown(true);
        }}
      >
        Press Tab for Me
      </Button>
      <p className="type-body-01 text-text-secondary">
        {shown ? "Look at the top left of this page." : "It shows only with the keyboard."}
      </p>
    </div>
  );
}
