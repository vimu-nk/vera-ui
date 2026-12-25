import { BackToTop } from "@vera-ui/react";
import { useRef } from "react";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Navigation/Back to Top",
  component: BackToTop,
  parameters: { layout: "padded" },
});

function Demo() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="relative w-full max-w-xl overflow-hidden rounded-container border border-border-subtle-01 bg-layer-01">
      <section
        ref={box}
        aria-label="Stock Items"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling area needs the keyboard
        tabIndex={0}
        className="h-96 overflow-y-auto outline-none"
      >
        <ul className="divide-y divide-border-subtle-01">
          {Array.from({ length: 60 }, (_, i) => (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list
              key={i}
              className="flex h-10 items-center justify-between px-4 type-body-compact-01"
            >
              <span>Item {1001 + i}</span>
              <span className="text-text-secondary tabular-nums">{(i * 37) % 210} in stock</span>
            </li>
          ))}
        </ul>
      </section>
      <BackToTop scrollRef={box} position="absolute" />
    </div>
  );
}

/** Scroll the list: the button appears, and its ring shows how far down you are. */
export const Default = meta.story({
  render: () => <Demo />,
  play: async () => {
    screen.getByRole("region", { name: "Stock Items" }).scrollTo({ top: 1300 });
    await waitFor(() => expect(screen.getByRole("button", { name: "Back to Top" })).toBeVisible());
  },
});
