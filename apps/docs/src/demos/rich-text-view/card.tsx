import { RichTextView } from "@vera-ui/editor/view";
import { Card } from "@vera-ui/react";
import { at, doc, marked, p } from "../letters";

export default function Example() {
  return (
    <Card title="Notice Board" className="w-96 max-w-full">
      <RichTextView
        size="sm"
        headingLevel={4}
        value={doc(
          p("The parking lot is ", marked("closed on Friday", "bold"), ". Please use Mill Road."),
          p("Questions go to ", at("tomas"), "."),
        )}
      />
    </Card>
  );
}
