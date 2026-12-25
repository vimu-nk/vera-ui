import { Button, LoadingBar } from "@vera-ui/react";
import { useState } from "react";
import { expect, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Loading Bar",
  component: LoadingBar,
  args: { loading: false },
  render: () => {
    const [loading, setLoading] = useState(false);
    return (
      <div className="relative w-[28rem] max-w-full overflow-hidden rounded-container border border-border-subtle-01 bg-layer-01">
        <LoadingBar loading={loading} label="Refreshing Fleet" />
        <div className="flex items-center justify-between border-b border-border-subtle-01 px-4 py-3">
          <h3 className="type-heading-compact-01">Fleet</h3>
          <Button size="sm" variant="secondary" onClick={() => setLoading((l) => !l)}>
            {loading ? "Stop" : "Refresh"}
          </Button>
        </div>
        <ul className={loading ? "opacity-70 transition-opacity" : "transition-opacity"}>
          {["NB-4471 · In Bay 4", "CAB-2210 · On Route", "KX-9083 · Parked"].map((v) => (
            <li key={v} className="px-4 py-2.5 type-body-compact-01">
              {v}
            </li>
          ))}
        </ul>
      </div>
    );
  },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Refresh" }));
    await waitFor(() =>
      expect(canvas.getByRole("progressbar", { name: "Refreshing Fleet" })).toBeInTheDocument(),
    );
    await expect(canvas.getByText("NB-4471 · In Bay 4")).toBeVisible();
  },
});
