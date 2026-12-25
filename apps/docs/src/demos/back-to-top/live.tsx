import { BackToTop } from "@vera-ui/react";
import { useRef } from "react";

const scans = Array.from({ length: 40 }, (_, index) => `Box ${index + 1}`);

export default function Example() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="relative w-80 max-w-full border border-border-subtle-01">
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: people scroll it with the keyboard */}
      <section ref={box} tabIndex={0} aria-label="Scans" className="h-56 overflow-y-auto p-4">
        <ol className="grid gap-3 type-body-01">
          {scans.map((scan) => (
            <li key={scan}>{scan}</li>
          ))}
        </ol>
      </section>
      <BackToTop scrollRef={box} position="absolute" after={0.5} />
    </div>
  );
}
