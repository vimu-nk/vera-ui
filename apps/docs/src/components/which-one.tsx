import { Button, ButtonGroup, ToggleButton } from "@vera-ui/react";
import { type ReactElement, type ReactNode, useState } from "react";

export interface Answer {
  /** In Title Case: "Start Something". */
  label: string;
  /** Either the next question… */
  question?: string;
  answers?: Answer[];
  /** …or the part that fits. */
  result?: {
    name: string;
    href: string;
    why: string;
    part?: ReactNode;
    /** The part stands above the words and takes the whole width. */
    wide?: boolean;
  };
}

/**
 * A few short questions that end at the right part. Earlier answers stay in sight, so people can
 * change one and see where that leads.
 */
export function WhichOne({
  question,
  answers,
  icon,
  wide = false,
}: {
  question: string;
  answers: Answer[];
  icon?: ReactNode;
  /** The parts take all the room there is, for charts. */
  wide?: boolean;
}): ReactElement {
  const [path, setPath] = useState<number[]>([]);
  const steps: { question: string; answers: Answer[] }[] = [{ question, answers }];
  let result: Answer["result"];
  for (const chosen of path) {
    const answer = steps.at(-1)?.answers[chosen];
    if (answer?.answers) steps.push({ question: answer.question ?? "", answers: answer.answers });
    result = answer?.result;
  }
  return (
    <section
      aria-label="Find the Right Part"
      className="my-6 overflow-hidden rounded-container border border-border-subtle-01"
    >
      <ol className="m-0 list-none bg-layer-01 p-0">
        {steps.map((step, at) => (
          <li
            key={step.question}
            className="m-0 animate-enter border-border-subtle-01 border-b p-4 first:animate-none reduced-motion:animate-none"
          >
            <p id={`which-${at}`} className="m-0 mb-2 type-heading-compact-01">
              {step.question}
            </p>
            <ButtonGroup aria-labelledby={`which-${at}`}>
              {step.answers.map((answer, index) => (
                <ToggleButton
                  key={answer.label}
                  pressed={path[at] === index}
                  onPressedChange={() => setPath([...path.slice(0, at), index])}
                >
                  {answer.label}
                </ToggleButton>
              ))}
            </ButtonGroup>
          </li>
        ))}
      </ol>
      <div aria-live="polite">
        {result && (
          <div
            key={result.name}
            className={`grid animate-enter items-center gap-6 p-4 md:p-6 reduced-motion:animate-none ${result.wide || !result.part ? "" : "md:grid-cols-2"}`}
          >
            <div>
              <h3 className="m-0 type-heading-03">{result.name}</h3>
              <p className="mt-1 mb-4 type-body-01 text-text-secondary">{result.why}</p>
              <Button variant="secondary" href={result.href} endIcon={icon}>
                Read About It
              </Button>
            </div>
            {result.part && (
              <div
                className={`min-w-0 ${result.wide ? "order-first" : "max-md:order-first"} ${wide || result.wide ? "" : "flex justify-center"}`}
              >
                {result.part}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
