import { CheckCircle, XCircle } from "@phosphor-icons/react";
import { ErrorBoundary, Icon, SegmentedControl, ToggleButton } from "@vera-ui/react";
import {
  type ComponentType,
  type ReactElement,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { DemoRouter } from "@/lib/demo-router";
import { useLook } from "@/lib/look";
import { personaOf } from "@/lib/personas";
import { CodeBlock, type Source } from "./code";
import { DocsLink } from "./docs-link";

interface FromMdx {
  /** The example's name, such as `button/variants`. The build turns it into `part` and `source`. */
  of: string;
  part: ComponentType;
  source: Source;
}

const stage =
  "flex min-h-32 items-center justify-center overflow-x-auto bg-background p-6 text-text-primary max-md:p-4";

/** When an example breaks, only the example is gone and not the page around it. */
const Stage = ({ part: Part }: { part: ComponentType }): ReactElement => (
  <DemoRouter outside={DocsLink}>
    <ErrorBoundary title="This Example Stopped Working" resetKeys={[Part]}>
      <Part />
    </ErrorBoundary>
  </DemoRouter>
);

const never = () => () => {};
/** False in the built page for an example that has to wait for the browser. */
const useHere = (late: boolean): boolean =>
  useSyncExternalStore(
    never,
    () => true,
    () => !late,
  );

/** An example on a page of its own, for parts that fill a window. */
function Screen({
  of,
  theme,
  density,
  title,
  bare = false,
  wide = false,
  className,
}: {
  of: string;
  theme: "light" | "dark";
  density: "compact" | "default";
  title: string;
  /** Without space around it, for a whole app. */
  bare?: boolean;
  /** As wide as the page, for a part that takes the width it gets. */
  wide?: boolean;
  className: string;
}): ReactElement {
  const query = new URLSearchParams({
    demo: of,
    theme,
    density,
    ...(bare ? { bare: "1" } : {}),
    ...(wide ? { wide: "1" } : {}),
  });
  // Light or dark is known only in the browser, and a frame that starts wrong loads twice.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <div className={`max-w-full ${className}`} />;
  return (
    <iframe
      title={title}
      loading="lazy"
      src={`${import.meta.env.BASE_URL}${import.meta.env.VITE_PREVIEW ? "frame.html" : "frame/"}?${query}`}
      className={`max-w-full bg-background ${className}`}
    />
  );
}

/** A window as wide as on a computer, made smaller to fit into the page. */
function Desk({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.7);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setScale(Math.min(1, el.clientWidth / width));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [width]);
  return (
    <div ref={box} className="overflow-hidden" style={{ height: height * scale }}>
      <div className="origin-top-left" style={{ width: scale < 1 ? width : undefined, scale }}>
        {children}
      </div>
    </div>
  );
}

/** A whole app or page in the middle of the text. */
function Window({
  size,
  ...rest
}: Pick<Parameters<typeof Screen>[0], "of" | "theme" | "density"> & {
  size: true | "low" | "desk";
}): ReactElement {
  const height = size === "desk" ? "h-[700px]" : size === "low" ? "h-72" : "h-[36rem]";
  const screen = (
    <Screen
      {...rest}
      bare
      title="The example in a window of its own"
      className={`block w-full ${height}`}
    />
  );
  if (size !== "desk") return screen;
  return (
    <Desk width={1120} height={700}>
      {screen}
    </Desk>
  );
}

/** An example that works, with its code under it. */
export function Demo({
  of,
  part: Part,
  source,
  wide,
  screen = false,
  late = false,
}: FromMdx & {
  wide?: boolean;
  /** Gives it a window of its own, for a whole app or page: a low one, or one as wide as on a computer. */
  screen?: boolean | "low" | "desk";
  /** Draws it in the browser only, for examples that count from the time it is now. */
  late?: boolean;
}): ReactElement {
  const here = useHere(late);
  const look = useLook();
  return (
    <div className="my-6">
      <div className="overflow-hidden rounded-t-container border border-border-subtle-01 border-b-0">
        {screen ? (
          <Window
            of={of}
            size={screen}
            theme={look.dark ? "dark" : "light"}
            density={look.density === "compact" ? "compact" : "default"}
          />
        ) : (
          <div data-example="" className={stage}>
            <div className={wide ? "w-full" : "max-w-full"}>{here && <Stage part={Part} />}</div>
          </div>
        )}
      </div>
      <CodeBlock {...source} maxLines={14} className="my-0 rounded-t-none" />
    </div>
  );
}

/**
 * The first example on a component's page. Its switches change only this example, so a reader can
 * put dark and light, or tight and roomy, side by side with the rest of the page.
 */
export function LiveDemo({
  of,
  part: Part,
  source,
  phone: startsAsPhone = false,
  wide = false,
  screen = false,
  late = false,
}: FromMdx & {
  /** Starts at the width of a phone, for a part that wide screens don't show. */
  phone?: boolean;
  /** Takes the whole width, for tables, charts and pages. */
  wide?: boolean;
  /** Gives it a window of its own, for a whole app or page, or one as wide as on a computer. */
  screen?: boolean | "desk";
  /** Draws it in the browser only, for examples that count from the time it is now. */
  late?: boolean;
}): ReactElement {
  const here = useHere(late);
  const look = useLook();
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);
  const [compact, setCompact] = useState<boolean | null>(null);
  const [chosenPhone, setPhone] = useState<boolean | null>(null);
  // Whoever reads as somebody sees the example the way that person would.
  const reader = personaOf(look.reader);
  const phone = chosenPhone ?? (startsAsPhone || Boolean(reader?.phone));
  const usuallyCompact = look.density === "compact" || Boolean(reader?.compact);
  const shownTheme = theme ?? (look.dark ? "dark" : "light");
  const shownDensity = (compact ?? usuallyCompact) ? "compact" : "default";
  return (
    <div className="my-6">
      <div className="overflow-hidden rounded-t-container border border-border-subtle-01 border-b-0">
        <div className="flex flex-wrap items-center gap-2 border-border-subtle-01 border-b bg-layer-01 p-2">
          <SegmentedControl
            aria-label="Theme of This Example"
            size="sm"
            value={shownTheme}
            onValueChange={(value) => setTheme(value as "light" | "dark")}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
          />
          <SegmentedControl
            aria-label="Width of This Example"
            size="sm"
            value={phone ? "phone" : "wide"}
            onValueChange={(value) => setPhone(value === "phone")}
            options={[
              { value: "wide", label: "Wide" },
              { value: "phone", label: "Phone" },
            ]}
          />
          <ToggleButton
            size="sm"
            variant="ghost"
            pressed={shownDensity === "compact"}
            onPressedChange={setCompact}
          >
            Compact
          </ToggleButton>
        </div>
        {phone ? (
          <div className="flex justify-center bg-background p-4">
            <Screen
              of={of}
              bare={Boolean(screen)}
              wide={wide}
              theme={shownTheme}
              density={shownDensity}
              title="The example at the width of a phone"
              className={`${wide || screen ? "h-[36rem]" : "h-96"} w-[375px] rounded-overlay border border-border-strong-01`}
            />
          </div>
        ) : screen ? (
          <Window of={of} size={screen} theme={shownTheme} density={shownDensity} />
        ) : (
          // Without a choice of its own, the example follows the page.
          <div
            data-example=""
            data-theme={theme ?? undefined}
            data-density={compact === null && !reader?.compact ? undefined : shownDensity}
            className={`${stage} min-h-48`}
          >
            <div className={wide ? "w-full" : "max-w-full"}>{here && <Stage part={Part} />}</div>
          </div>
        )}
      </div>
      <CodeBlock {...source} maxLines={14} className="my-0 rounded-t-none" />
    </div>
  );
}

/** Two examples beside each other: how to do it, and how not to. */
export function Compare({ children }: { children: ReactNode }): ReactElement {
  return <div className="my-6 grid gap-6 md:grid-cols-2 md:gap-4">{children}</div>;
}

function Advice({ part: Part, good, children }: FromMdx & { good: boolean; children: ReactNode }) {
  return (
    // Two rows of the grid around it, so pictures and texts beside each other are equally high.
    <figure className="row-span-2 grid min-w-0 grid-rows-subgrid gap-y-0 overflow-hidden rounded-container border border-border-subtle-01">
      <div
        data-example=""
        className="flex min-h-36 min-w-0 items-center justify-center overflow-x-auto bg-background p-4"
      >
        <Stage part={Part} />
      </div>
      <figcaption className="flex gap-2 border-border-subtle-01 border-t bg-layer-01 px-4 py-3.5 type-body-01 text-text-secondary">
        <Icon
          icon={good ? CheckCircle : XCircle}
          size="md"
          weight="fill"
          className={
            good ? "shrink-0 text-status-success-icon" : "shrink-0 text-status-danger-icon"
          }
        />
        <div className="min-w-0 [&>p]:m-0">
          <strong className="font-semibold text-text-primary">{good ? "Do" : "Don't"}</strong>{" "}
          <span className="[&>p]:inline">{children}</span>
        </div>
      </figcaption>
    </figure>
  );
}

export const Do = (props: FromMdx & { children: ReactNode }): ReactElement => (
  <Advice {...props} good />
);
export const Dont = (props: FromMdx & { children: ReactNode }): ReactElement => (
  <Advice {...props} good={false} />
);
