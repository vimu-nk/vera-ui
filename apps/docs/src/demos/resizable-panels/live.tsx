import { Prose, ResizablePanels, TextArea } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [text, setText] = useState("The office is closed from December 25 to January 1.");
  return (
    <ResizablePanels
      className="h-64 rounded-container border border-border-subtle-01 bg-layer-01"
      label="Your Text"
      defaultSize="50%"
      start={
        <div className="p-4">
          <TextArea aria-label="Your Text" rows={6} value={text} onValueChange={setText} />
        </div>
      }
      end={
        <Prose className="p-4">
          <h3>How It Will Look</h3>
          <p>{text}</p>
        </Prose>
      }
    />
  );
}
