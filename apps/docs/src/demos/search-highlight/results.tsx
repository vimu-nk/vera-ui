import { SearchHighlight } from "@vera-ui/react";

const results = [
  "Overtime is paid at one and a half times the hourly rate.",
  "Ask your line manager before you work overtime on the weekend.",
];

export default function Example() {
  return (
    <ul className="grid max-w-md gap-3 type-body-01">
      {results.map((text) => (
        <li key={text}>
          <SearchHighlight text={text} query="overtime" />
        </li>
      ))}
    </ul>
  );
}
