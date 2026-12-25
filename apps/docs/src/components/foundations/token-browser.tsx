import {
  Button,
  CopyButton,
  cn,
  EmptyState,
  SearchInput,
  SegmentedControl,
  Skeleton,
} from "@vera-ui/react";
import { type ReactElement, useDeferredValue, useEffect, useState } from "react";
import type { TokenRow } from "../../../build/tokens";

const GROUPS = [
  "All",
  "Color",
  "Palette",
  "Type",
  "Space and Size",
  "Shape and Depth",
  "Motion",
  "Layout",
  "Components",
];
const PAGE = 60;

/** A small picture of the value, where a picture says more. */
function Sample({ token }: { token: TokenRow }): ReactElement {
  const value = `var(--vera-${token.name})`;
  const box = "h-7 w-10 shrink-0 rounded-control";
  if (/^(#|rgb|oklch)/.test(token.value))
    return (
      <span
        className={cn(box, "border border-border-subtle-01")}
        style={{ backgroundColor: value }}
      />
    );
  if (token.name.startsWith("shadow-"))
    return <span className={cn(box, "bg-layer-01")} style={{ boxShadow: value }} />;
  if (token.name.includes("radius"))
    return (
      <span
        className="size-7 shrink-0 border-2 border-border-interactive"
        style={{ borderRadius: value }}
      />
    );
  if (token.name.startsWith("type-"))
    return (
      <span className="w-10 shrink-0 overflow-hidden" style={{ font: value, fontSize: "1.25rem" }}>
        Ag
      </span>
    );
  const px = /^([\d.]+)px$/.exec(token.value)?.[1];
  return (
    <span className="flex w-10 shrink-0 overflow-hidden">
      {px && <span className="h-3 bg-interactive" style={{ width: value, maxWidth: "100%" }} />}
    </span>
  );
}

/** All tokens, found by name, value or use. The list comes in when the page opens. */
export function TokenBrowser(): ReactElement {
  const [tokens, setTokens] = useState<TokenRow[] | null>(null);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("All");
  const [count, setCount] = useState(PAGE);
  const typed = useDeferredValue(query)
    .toLowerCase()
    .replace(/^(var\()?--vera-/, "")
    .replace(/^(bg|text|border|rounded|ease)-/, (start) =>
      tokens?.some(({ name }) => name.includes(start)) ? start : "",
    )
    .split(/[\s)]+/)
    .filter(Boolean);
  useEffect(() => {
    void import("virtual:tokens").then((all) => setTokens(all.tokens));
  }, []);
  const found =
    tokens?.filter(
      (token) =>
        (group === "All" || token.group === group) &&
        typed.every((word) =>
          `${token.name} ${token.value} ${token.dark ?? ""} ${token.use ?? ""}`
            .toLowerCase()
            .includes(word),
        ),
    ) ?? [];
  return (
    <div className="my-6">
      <SearchInput
        aria-label="Search Tokens"
        placeholder="Such as layer, button or 16px"
        value={query}
        clearable
        onClear={() => setQuery("")}
        onChange={(event) => {
          setQuery(event.currentTarget.value);
          setCount(PAGE);
        }}
      />
      <div className="mt-3 overflow-x-auto pb-1">
        <SegmentedControl
          aria-label="Group"
          size="sm"
          value={group}
          onValueChange={(next) => {
            setGroup(next);
            setCount(PAGE);
          }}
          options={GROUPS.map((name) => ({ value: name, label: name }))}
        />
      </div>
      <p aria-live="polite" className="mt-4 mb-2 type-body-01 text-text-secondary">
        {tokens ? `${found.length.toLocaleString("en-US")} tokens` : "Loading the tokens"}
      </p>
      {!tokens && <Skeleton className="h-96 w-full" />}
      {tokens && found.length === 0 && (
        <EmptyState size="sm" title="No Token Matches" kind="no-results">
          Try part of a name, such as border, or a value, such as 8px.
        </EmptyState>
      )}
      <ul className="m-0 list-none p-0">
        {found.slice(0, count).map((token) => (
          <li
            key={token.name}
            className="m-0 flex items-center gap-3 border-border-subtle-01 border-t py-2 last:border-b"
          >
            <Sample token={token} />
            <div className="min-w-0 flex-1">
              <code className="bg-transparent p-0 type-code-02 break-words">
                --vera-{token.name}
              </code>
              {token.use && <div className="type-helper-01 text-text-secondary">{token.use}</div>}
              <div className="type-code-01 break-words text-text-secondary">
                {token.value}
                {token.dark && <span className="block">{token.dark} in dark</span>}
                {token.compact && <span className="block">{token.compact} in compact</span>}
              </div>
            </div>
            {token.from && (
              <code className="max-w-56 truncate bg-transparent p-0 type-code-01 text-text-secondary max-lg:hidden">
                {token.from}
              </code>
            )}
            <CopyButton
              iconOnly
              size="sm"
              value={`var(--vera-${token.name})`}
              label={`Copy ${token.name}`}
            />
          </li>
        ))}
      </ul>
      {found.length > count && (
        <Button className="mt-4" variant="secondary" onClick={() => setCount(count + PAGE * 2)}>
          Show More
        </Button>
      )}
    </div>
  );
}
