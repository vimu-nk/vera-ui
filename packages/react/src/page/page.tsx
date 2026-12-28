import {
  type CSSProperties,
  createContext,
  type ReactElement,
  type ReactNode,
  useMemo,
  useState,
} from "react";
import { cn } from "../lib/cn";

/** Lets the Page Header say how much of the top it keeps while people scroll. */
export const PageContext = createContext<{ setHeld: (pixels: number) => void } | null>(null);

const WIDTH = {
  reading: "var(--vera-layout-reading-max)",
  form: "60rem",
  full: "var(--vera-layout-content-max)",
  edge: "none",
} as const;

export interface PageProps {
  /** A Page Header. */
  header?: ReactNode;
  /** The sections of the page, with even space between them. */
  children?: ReactNode;
  /** An Action Bar. */
  footer?: ReactNode;
  /**
   * How wide the content may grow: `reading` for text, `form` for forms and settings, `full`
   * for tables and dashboards, `edge` for a map or a video that touches the edges on all sides.
   * @default "full"
   */
  width?: keyof typeof WIDTH;
  /**
   * Gives the content exactly the height that is left, so it scrolls inside instead of the
   * page. For a Split View, a board or a map. On phones the page scrolls as usual.
   */
  fill?: boolean;
  className?: string;
  /** Of the content. */
  contentClassName?: string;
}

/**
 * One page of an app: its margins, the width of its content, and the space between sections.
 * Put it inside an App Shell, with a Page Header on top.
 */
export function Page({
  header,
  children,
  footer,
  width = "full",
  fill = false,
  className,
  contentClassName,
}: PageProps): ReactElement {
  const [held, setHeld] = useState(0);
  const context = useMemo(() => ({ setHeld }), []);
  const edge = width === "edge";
  return (
    <PageContext value={context}>
      <div
        // App Shell keeps no room for a scrollbar beside a page that has no use for it.
        data-page-flush={edge || fill ? "" : undefined}
        style={
          {
            "--page-max": WIDTH[width],
            // For sticky parts further down, such as the header of a table or Stacked Headers.
            "--vera-page-top": `calc(var(--vera-shell-top, 0px) + ${held}px)`,
          } as CSSProperties
        }
        className={cn(
          "flex min-w-0 flex-1 flex-col ps-(--page-gutter) pe-(--page-gutter-end)",
          "[--page-gutter:var(--vera-space-page-margin)] max-md:[--page-gutter:1rem]",
          // The room kept for a scrollbar counts as margin, so both sides look the same.
          "[--page-gutter-end:max(0.5rem,calc(var(--page-gutter)-var(--vera-shell-gutter,0px)))]",
          fill && "md:min-h-0 md:overflow-hidden",
          className,
        )}
      >
        {header}
        <div
          className={cn(
            "flex min-w-0 flex-1 flex-col",
            // The header and the footer keep their margins.
            edge
              ? "-ms-(--page-gutter) -me-(--page-gutter-end)"
              : "mx-auto w-full max-w-(--page-max) gap-section-gap",
            !edge && (header ? "pt-section-gap" : "pt-6"),
            !edge && (fill ? "md:pb-4 max-md:pb-6" : footer ? "pb-6" : "pb-10"),
            fill && "md:min-h-0",
            // What the keyboard or a link moves to never ends up under the header.
            "[&_:is(a,button,input,select,textarea,summary,[tabindex],[id])]:scroll-mt-[calc(var(--vera-page-top)+0.75rem)]",
            footer &&
              "[&_:is(a,button,input,select,textarea,summary,[tabindex])]:scroll-mb-[calc(var(--vera-shell-bottom,0px)+5rem)]",
            contentClassName,
          )}
        >
          {children}
        </div>
        {footer}
      </div>
    </PageContext>
  );
}
