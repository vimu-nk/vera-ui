import { Field, TextInput } from "@vera-ui/react";
import { useState } from "react";

const SMALL = new Set("a an the and or but nor of on in at to by for from with per as".split(" "));
const UNITS = new Set("kg g km m cm mm min s h kwh l ml mph lb ft".split(" "));

/** Capitals for a label. Units after a number, codes and names such as iPhone stay as they are. */
function titleCase(text: string) {
  const words = text.trim().split(/\s+/);
  return words
    .map((word, at) => {
      if (/[A-Z\d].*[A-Z\d]|^[a-z]+[A-Z]/.test(word)) return word;
      if (at > 0 && /\d$/.test(words[at - 1] ?? "") && UNITS.has(word.toLowerCase())) return word;
      const inside = at > 0 && at < words.length - 1;
      if (inside && SMALL.has(word.toLowerCase())) return word.toLowerCase();
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

export default function Example() {
  const [text, setText] = useState("late vans at the docks and yards");
  const sentence = /[.!?]$/.test(text.trim());
  return (
    <div className="grid w-96 max-w-full gap-5">
      <Field
        label="Your Label"
        description={
          sentence
            ? "It ends with a period, so it's a sentence and keeps its small letters."
            : "Try one with a number and a unit, such as delayed 25 min."
        }
      >
        <TextInput value={text} onValueChange={setText} />
      </Field>
      <p className="m-0 min-h-7 type-heading-03 text-text-primary" aria-live="polite">
        {sentence ? text : titleCase(text)}
      </p>
    </div>
  );
}
