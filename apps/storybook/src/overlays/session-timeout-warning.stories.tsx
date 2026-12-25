import { Button, SessionTimeoutWarning } from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

/** On the Docs page the warning waits for a press, or it would cover the page. */
function Demo({ start }: { start: boolean }) {
  // The session ends 95 seconds from now, so the two-minute warning shows at once.
  const [expiresAt, setExpiresAt] = useState(() => Date.now() + (start ? 95_000 : 15 * 60_000));
  const [log, setLog] = useState("Session active.");
  return (
    <div className="flex flex-col items-center gap-2">
      <output className="type-body-compact-01 text-text-secondary">{log}</output>
      {!start && (
        <Button onClick={() => setExpiresAt(Date.now() + 95_000)}>Show the Warning</Button>
      )}
      <SessionTimeoutWarning
        expiresAt={expiresAt}
        onStaySignedIn={() => {
          setExpiresAt(Date.now() + 15 * 60_000);
          setLog("Session extended by 15 minutes.");
        }}
        onSignOut={() => setLog("Signed out.")}
        onTimeout={() => setLog("Timed out.")}
      />
    </div>
  );
}

const meta = preview.meta({
  title: "Overlays/Session Timeout Warning",
  component: SessionTimeoutWarning,
  args: { expiresAt: 0, onStaySignedIn: () => {}, onSignOut: () => {}, onTimeout: () => {} },
});

export const Default = meta.story({
  render: (_, { viewMode }) => <Demo start={viewMode !== "docs"} />,
  play: async ({ canvas, userEvent }) => {
    const ask = await screen.findByRole("alertdialog", { name: "Are You Still There?" });
    await waitFor(() => expect(ask).toBeVisible());
    await expect(ask).toHaveTextContent(/1:3\d/);
    await userEvent.click(screen.getByRole("button", { name: "Stay Signed In" }));
    await waitFor(() => expect(canvas.getByText("Session extended by 15 minutes.")).toBeVisible());
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  },
});
