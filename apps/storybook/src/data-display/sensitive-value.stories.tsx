import { FormattedValue, KeyValueList, SensitiveValue } from "@vera-ui/react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const still = () =>
  waitFor(() =>
    expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
  );
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const onReveal = fn();
const onHide = fn();

const meta = preview.meta({
  title: "Data Display/Sensitive Value",
  component: SensitiveValue,
  args: { label: "Bank Account", value: "8800 1234 4471", ending: "4471", onReveal },
});

/** Shown only on request. The ring runs down, then it hides itself again. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.queryByText("8800 1234 4471")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: /Show/ }));
    await waitFor(() => expect(canvas.getByText("8800 1234 4471")).toBeVisible());
    await expect(onReveal).toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: /Hide/ }));
    await waitFor(() => expect(canvas.queryByText("8800 1234 4471")).toBeNull());
  },
});

/** When the time runs out, dots wipe back over the value and the space closes smoothly. */
export const HidesItself = meta.story({
  args: { hideAfter: 3000, onHide },
  play: async ({ canvas }) => {
    onHide.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: /Show/ }));
    await waitFor(() => expect(canvas.getByText("8800 1234 4471")).toBeVisible());
    await waitFor(() => expect(onHide).toHaveBeenCalledOnce(), { timeout: 5000 });
    // Gone from the page itself, not only from sight.
    await waitFor(() => expect(canvas.queryByText("8800 1234 4471")).toBeNull());
    await expect(canvas.getByRole("button", { name: "Show Bank Account" })).toBeVisible();
  },
});

/** `load` fetches the value when someone asks, so it is never in the page before that. */
export const FetchedOnRequest = meta.story({
  render: () => (
    <div className="w-96">
      <KeyValueList
        layout="beside"
        items={[
          {
            label: "Salary",
            value: (
              <SensitiveValue
                label="Salary"
                hideAfter={0}
                load={async () => {
                  await wait(400);
                  return <FormattedValue value={2450} type="currency" />;
                }}
              />
            ),
          },
          {
            label: "National ID",
            value: (
              <SensitiveValue
                label="National ID"
                ending="712V"
                hideAfter={0}
                load={async () => {
                  await wait(300);
                  throw new Error("offline");
                }}
              />
            ),
          },
          {
            label: "Medical Notes",
            value: <SensitiveValue label="Medical Notes" canReveal={false} />,
          },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Show Salary/ }));
    await waitFor(() => expect(canvas.getByText(/2,450/)).toBeVisible());
    await still();
  },
});
