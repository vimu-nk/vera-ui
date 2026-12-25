import { CodeSnippet } from "@vera-ui/react";
import type { ReactElement } from "react";
import type { Piece } from "../../build/code";

export interface Source {
  code: string;
  lines: Piece[][];
}

/** Code that was colored while the site was built. */
export function CodeBlock({
  code,
  lines,
  title,
  language,
  maxLines,
  className = "my-4",
}: Source & {
  title?: string;
  language?: string;
  maxLines?: number;
  className?: string;
}): ReactElement {
  return (
    <CodeSnippet
      code={code}
      title={title}
      language={title ? language : undefined}
      maxLines={maxLines}
      className={className}
      highlight={(line, at) =>
        lines[at]?.map(([text, color], index) =>
          color ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: the pieces of a line never move
            <span key={index} data-code={color}>
              {text}
            </span>
          ) : (
            text
          ),
        ) ?? line
      }
    />
  );
}
