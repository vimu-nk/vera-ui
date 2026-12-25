import { BackToTop, OnThisPage, type OnThisPageItem } from "@vera-ui/react";
import { useRef } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Navigation/On This Page",
  component: OnThisPage,
  parameters: { layout: "fullscreen" },
});

const items: OnThisPageItem[] = [
  { id: "summary", label: "Summary" },
  { id: "earnings", label: "Earnings" },
  { id: "overtime", label: "Overtime", level: 2 },
  { id: "allowances", label: "Allowances", level: 2 },
  { id: "deductions", label: "Deductions" },
  { id: "tax", label: "Tax" },
  { id: "history", label: "History" },
];

function Page({ withButton = false }: { withButton?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="relative bg-background">
      <section
        ref={box}
        aria-label="Pay Stub Guide"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling area needs the keyboard
        tabIndex={0}
        className="h-[560px] overflow-y-auto outline-none"
      >
        <div className="mx-auto flex max-w-4xl items-start gap-10 p-6 max-md:flex-col max-md:gap-3">
          <OnThisPage
            items={items}
            className="sticky top-6 w-48 shrink-0 max-md:top-3 max-md:z-1 max-md:w-full"
          />
          <article className="min-w-0 flex-1">
            <h1 className="type-heading-05">How Pay Is Worked Out</h1>
            {items.map((item) => (
              <section key={item.id} id={item.id} className="pt-8 outline-none">
                <h2 className={item.level === 2 ? "type-heading-02" : "type-heading-03"}>
                  {item.label}
                </h2>
                <p className="mt-2 type-body-02 text-text-secondary">
                  This part explains {item.label.toLowerCase()} for the month. Every figure on a pay
                  stub has a line here that says where it comes from, who approved it and how to ask
                  about it.
                </p>
                <p className="mt-3 type-body-02 text-text-secondary">
                  Rates change with your contract, so the numbers on your own pay stub are the ones
                  that count. If something looks wrong, tell the payroll team before the 20th and it
                  is fixed in the same run.
                </p>
              </section>
            ))}
          </article>
        </div>
      </section>
      {withButton && <BackToTop scrollRef={box} after={0.5} position="absolute" />}
    </div>
  );
}

const toc = () => within(screen.getByRole("navigation", { name: "On This Page" }));

/** The marker follows the section being read. */
export const Default = meta.story({
  render: () => <Page />,
  play: async () => {
    await expect(toc().getByRole("link", { name: "Summary" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    await userEvent.click(toc().getByRole("link", { name: "Deductions" }));
    await expect(toc().getByRole("link", { name: "Deductions" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    await waitFor(() => expect(document.getElementById("deductions")).toHaveFocus());
    // Scrolling moves it too.
    await waitFor(() =>
      expect(document.getElementById("deductions")?.getBoundingClientRect().top).toBeLessThan(120),
    );
    await new Promise((resolve) => setTimeout(resolve, 1000));
    screen.getByRole("region", { name: "Pay Stub Guide" }).scrollTo({ top: 0 });
    await waitFor(() =>
      expect(toc().getByRole("link", { name: "Summary" })).toHaveAttribute(
        "aria-current",
        "location",
      ),
    );
  },
});

/** Back to Top appears further down. Its ring fills as the page is read. */
export const WithBackToTop = meta.story({
  name: "With Back to Top",
  tags: ["!autodocs"],
  render: () => <Page withButton />,
  play: async () => {
    const box = screen.getByRole("region", { name: "Pay Stub Guide" });
    box.scrollTo({ top: 900 });
    const button = await screen.findByRole("button", { name: "Back to Top" });
    await waitFor(() => expect(button).toBeVisible());
    await userEvent.click(button);
    await waitFor(() => expect(box.scrollTop).toBe(0), { timeout: 3000 });
    // The smooth scroll may still be settling and win over the first try, so scroll until it holds.
    await waitFor(() => {
      box.scrollTo({ top: 700 });
      expect(screen.getByRole("button", { name: "Back to Top" })).toBeVisible();
    });
  },
});
