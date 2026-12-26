import { useRender } from "@base-ui/react/use-render";
import { ArrowUpRight } from "@phosphor-icons/react";
import { type ReactElement, useContext } from "react";
import { tv, type VariantProps } from "../lib/cn";
import { isAppHref, LinkContext } from "../lib/nav-link";
import { useWords } from "../lib/use-words";
import { linkWords } from "./words";

export const linkStyles = tv({
  base: [
    "inline-flex items-baseline gap-0.5 rounded-[2px] underline-offset-[0.2em]",
    "transition-[color,text-decoration-color] duration-fast-02 ease-productive-standard",
    "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
    "[&_svg]:size-[0.875em] [&_svg]:shrink-0 [&_svg]:self-center",
  ],
  variants: {
    variant: {
      // Inside running text: always underlined, so it is not told apart by color alone.
      inline: "text-link-text underline decoration-1 hover:text-link-text-hover hover:decoration-2",
      // On its own line, in lists, cards and tables: underline appears on hover.
      standalone: "text-link-text no-underline hover:text-link-text-hover hover:underline",
      // Quiet links in dense tables and footers: body color until hovered.
      subtle:
        "text-link-subtle-text underline decoration-1 decoration-border-strong-01 hover:text-link-text-hover hover:decoration-current",
    },
    visited: { true: "visited:text-link-text-visited" },
  },
  defaultVariants: { variant: "inline" },
});

export interface LinkProps extends useRender.ComponentProps<"a">, VariantProps<typeof linkStyles> {
  /**
   * "inline" is underlined, for links in a sentence. "standalone" is for links on their own line,
   * in lists and cards. "subtle" keeps the text color, for footers and full tables.
   * @default "inline"
   */
  variant?: VariantProps<typeof linkStyles>["variant"];
  /** Shows links that people have opened before in another color. Good in long lists. */
  visited?: boolean;
  /**
   * Opens in a new tab with a ↗ arrow, and tells screen readers so. Sets
   * `target="_blank"` and `rel="noopener noreferrer"`.
   */
  external?: boolean;
  /** Text read after the label for external links. @default "(opens in a new tab)" */
  externalLabel?: string;
}

/**
 * Goes to another page or place. Use Button for actions. Inside a LinkProvider it goes through
 * your router by itself; for one link, pass `render={<RouterLink to="/payroll" />}`.
 */
export function Link({
  variant,
  visited,
  external = false,
  externalLabel,
  className,
  render,
  children,
  ...rest
}: LinkProps): ReactElement {
  const words = useWords("link", linkWords);
  const Router = useContext(LinkContext);
  const routed = Router && !external && isAppHref(rest.href);
  return useRender({
    defaultTagName: "a",
    render: render ?? (routed ? <Router /> : undefined),
    props: {
      ...rest,
      ...(external ? { target: "_blank", rel: "noopener noreferrer" } : {}),
      className: linkStyles({ variant, visited, class: className as string | undefined }),
      children: (
        <>
          {children}
          {external && (
            <>
              <ArrowUpRight aria-hidden="true" focusable="false" weight="bold" />
              <span className="sr-only">{externalLabel ?? words.newTab}</span>
            </>
          )}
        </>
      ),
    },
  });
}
