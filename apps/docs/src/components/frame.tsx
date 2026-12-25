import { ConfirmHost, FormatProvider, ToastProvider, TooltipProvider } from "@vera-ui/react";
import { type ComponentType, type ReactElement, useEffect, useState } from "react";
import { DemoRouter } from "@/lib/demo-router";
import { useLook } from "@/lib/look";
import { settingsOf } from "@/lib/regions";

const demos = import.meta.glob<{ default: ComponentType }>("../demos/**/*.tsx");

/** One example, or one of the ready-made pages, alone on a small page, so it can be shown at the real width of a phone. */
export function FrameContent(): ReactElement {
  const [Part, setPart] = useState<ComponentType | null>(null);
  const [bare, setBare] = useState(false);
  const { region, units } = useLook();
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const root = document.documentElement;
    setBare(query.has("bare"));
    // After the look of the whole website, which this page reads as well.
    const settle = setTimeout(() => {
      root.dataset.theme = query.get("theme") === "dark" ? "dark" : "light";
      root.dataset.density = query.get("density") === "compact" ? "compact" : "default";
    });
    const start = query.get("start");
    if (start)
      void import("ready-made/app").then(({ App }) => setPart(() => () => <App start={start} />));
    else
      void demos[`../demos/${query.get("demo")}.tsx`]?.().then((all) => setPart(() => all.default));
    return () => clearTimeout(settle);
  }, []);
  return (
    <FormatProvider {...settingsOf(region)} units={units}>
      <TooltipProvider>
        <ToastProvider>
          {bare ? (
            // A whole app or page brings its own <main> and fills the frame.
            Part && (
              <DemoRouter>
                <Part />
              </DemoRouter>
            )
          ) : (
            <main className="flex min-h-dvh items-center justify-center bg-background p-4 text-text-primary">
              <div className="max-w-full">
                {Part && (
                  <DemoRouter>
                    <Part />
                  </DemoRouter>
                )}
              </div>
            </main>
          )}
          <ConfirmHost />
        </ToastProvider>
      </TooltipProvider>
    </FormatProvider>
  );
}
