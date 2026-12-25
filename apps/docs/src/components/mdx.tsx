import { Link } from "@vera-ui/react";
import type { ComponentProps } from "react";
import { Checklist, Keys, Note } from "./blocks";
import { CodeBlock } from "./code";
import { Compare, Demo, Do, Dont, LiveDemo, ReadyMade } from "./demo";
import { BrandPicker } from "./look-settings";
import { PageList } from "./page-list";
import { PartPicker } from "./part-picker";
import { PersonaBuilder } from "./persona-builder";
import { PersonaIntro, PersonaParts, PersonaTable } from "./personas";
import { Props } from "./props-table";
import { Related } from "./related";

/** Everything a page can use without importing it. */
export const parts = {
  a: ({ href = "", children }: ComponentProps<"a">) => (
    <Link href={href} external={/^https?:/.test(href)}>
      {children}
    </Link>
  ),
  BrandPicker,
  Checklist,
  CodeBlock,
  Compare,
  Demo,
  Do,
  Dont,
  Keys,
  LiveDemo,
  Note,
  PageList,
  PartPicker,
  PersonaBuilder,
  PersonaIntro,
  PersonaParts,
  PersonaTable,
  Props,
  ReadyMade,
  Related,
};
